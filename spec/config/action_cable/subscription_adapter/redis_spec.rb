require_relative '../../../../config/application'
require_relative '../../../../config/initializers/actioncable'
require 'climate_control'

RSpec.describe ActionCable::SubscriptionAdapter::Redis do
  let(:config) do
    with_modified_env REDIS_CABLE_RETRY_FOR_SECONDS: '900' do
      Rails.application.config_for(:cable, env: :production).to_h
    end
  end
  let(:server) do
    settings = ActionCable::Server::Configuration.new
    settings.cable = config
    ActionCable::Server::Base.new(config: settings)
  end
  let(:adapter) { described_class.new(server) }

  # Deliver only to channels the listener actually subscribed to on this connection.
  def connection(payload, disconnect: false)
    client = instance_double(Redis, unsubscribe: nil)
    allow(client).to receive(:without_reconnect).and_yield
    subscribed = []
    allow(client).to receive(:subscribe) do |channel, &block|
      unless block
        subscribed << channel
        next
      end

      callbacks = Redis::Subscription.new(&block).callbacks
      callbacks.fetch('subscribe').call(channel, 1)
      subscribed.each { |name| callbacks.fetch('message').call(name, payload) }
      raise Redis::ConnectionError if disconnect
    end
    client
  end

  it 'recovers an existing subscription after the default retry schedule would have expired' do
    failures = with_modified_env(REDIS_CABLE_RETRY_FOR_SECONDS: nil) { Chatwoot.cable_retry_delays.size }
    # Keep the configured attempt count without waiting for the backoff in real time.
    config.fetch(:reconnect_attempts).fill(0)
    first = connection('before', disconnect: true)
    recovered = connection('after')
    attempts = 0
    allow(Redis).to receive(:new) do
      attempts += 1
      next first if attempts == 1
      raise Redis::ConnectionError if attempts <= failures + 1

      recovered
    end

    messages = Queue.new
    adapter.subscribe('updates', ->(message) { messages << message })
    expect(Array.new(2) { messages.pop(timeout: 2) }).to match_array(%w[before after])
  ensure
    adapter.shutdown
    server.event_loop.stop
  end

  it 'keeps the listener retry schedule off the publisher connection' do
    publisher = instance_double(Redis, publish: 1)
    allow(Redis).to receive(:new).and_return(publisher)

    adapter.broadcast('updates', 'hello')

    expect(Redis).to have_received(:new).with(hash_excluding(:reconnect_attempts))
    expect(publisher).to have_received(:publish).with(anything, 'hello')
  end
end
