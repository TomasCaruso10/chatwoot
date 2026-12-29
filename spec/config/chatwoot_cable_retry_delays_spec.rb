require_relative '../../config/application'
require 'climate_control'

RSpec.describe Chatwoot, '.cable_retry_delays' do
  def retry_delays(seconds)
    with_modified_env REDIS_CABLE_RETRY_FOR_SECONDS: seconds do
      Rails.application.config_for(:cable, env: :production).fetch(:reconnect_attempts)
    end
  end

  it 'extends the listener retry window without slowing down initial recovery' do
    defaults = retry_delays(nil)
    delays = retry_delays('900')

    expect(delays).to start_with(*defaults)
    expect(delays.sum).to eq(900)
    expect(delays.max).to eq(60)
  end

  it 'shortens the last delay to fit a smaller window' do
    expect(retry_delays('1')).to eq([0.25, 0.5, 0.25])
  end

  it 'keeps the default backoff for invalid or non-positive durations' do
    defaults = retry_delays(nil)
    expect(defaults.sum).to eq(156.75)
    expect(retry_delays('5m')).to eq(defaults)
    expect(retry_delays('0')).to eq(defaults)
  end
end
