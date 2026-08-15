import { addClasses, removeClasses, toggleClass } from './DOMHelpers';
import { IFrameHelper } from './IFrameHelper';
import { isExpandedView } from './settingsHelper';
import {
  CHATWOOT_CLOSED,
  CHATWOOT_OPENED,
} from '../widget/constants/sdkEvents';
import { dispatchWindowEvent } from 'shared/helpers/CustomEventHelper';

// El escudo de John Deere con el ciervo calado, recortado del lockup de marca de Interagrovial
// y reescalado a este viewBox de 240. Lo pinta el 'fill' blanco de createBubbleIcon, igual que la
// burbuja original, así que el path va sin color propio.
export const bubbleSVG =
  'M 84.6 51.3 C 88.8 55.4 92.9 59.6 92.9 63.8 C 88.8 65.8 86.7 65.8 84.6 65.8 C 82.5 65.8 82.5 65.8 82.5 65.8 C 80.4 63.8 76.3 61.7 72.1 61.7 C 72.1 61.7 72.1 61.7 72.1 61.7 C 74.2 61.7 74.2 63.8 76.3 63.8 C 78.3 65.8 78.3 65.8 78.3 67.9 C 76.3 70.0 72.1 72.1 67.9 74.2 C 67.9 74.2 67.9 74.2 67.9 74.2 C 67.9 74.2 70.0 74.2 70.0 74.2 C 76.3 72.1 82.5 70.0 90.8 70.0 C 92.9 70.0 97.1 70.0 99.2 70.0 C 99.2 70.0 101.3 70.0 101.3 72.1 C 105.4 72.1 105.4 78.3 103.3 80.4 C 101.3 80.4 101.3 80.4 101.3 80.4 C 90.8 82.5 82.5 84.6 74.2 88.8 C 74.2 88.8 74.2 88.8 72.1 88.8 C 74.2 88.8 74.2 90.8 74.2 92.9 C 74.2 92.9 76.3 92.9 76.3 92.9 C 80.4 92.9 82.5 95.0 86.7 95.0 C 88.8 95.0 88.8 95.0 88.8 97.1 C 84.6 105.4 80.4 115.8 80.4 126.2 C 80.4 128.3 78.3 128.3 78.3 128.3 C 70.0 128.3 61.7 128.3 55.4 130.4 C 51.3 132.5 49.2 132.5 47.1 132.5 C 47.1 134.6 47.1 136.7 49.2 138.7 C 57.5 147.1 65.8 155.4 76.3 161.7 C 80.4 163.7 82.5 165.8 86.7 167.9 C 86.7 167.9 86.7 167.9 86.7 167.9 C 86.7 165.8 86.7 165.8 84.6 163.7 C 84.6 159.6 82.5 159.6 78.3 157.5 C 76.3 157.5 72.1 155.4 70.0 153.3 C 65.8 149.2 61.7 142.9 59.6 138.7 C 61.7 138.7 63.8 138.7 63.8 138.7 C 70.0 138.7 76.3 140.8 82.5 142.9 C 88.8 145.0 95.0 147.1 101.3 147.1 C 107.5 149.2 113.8 147.1 120.0 147.1 C 126.2 145.0 134.6 145.0 140.8 145.0 C 142.9 145.0 142.9 147.1 145.0 147.1 C 147.1 149.2 149.2 153.3 153.3 155.4 C 157.5 159.6 161.7 159.6 165.8 161.7 C 172.1 163.7 180.4 165.8 188.7 170.0 C 188.7 170.0 188.7 170.0 188.7 170.0 C 195.0 176.2 199.2 182.5 203.3 188.7 C 203.3 188.7 203.3 188.7 203.3 188.7 C 199.2 190.8 197.1 192.9 192.9 192.9 C 165.8 203.3 138.7 207.5 109.6 207.5 C 82.5 205.4 59.6 199.2 34.6 188.7 C 34.6 188.7 34.6 188.7 34.6 188.7 C 28.3 174.2 24.2 159.6 22.1 142.9 C 22.1 130.4 20.0 117.9 22.1 105.4 C 24.2 88.8 26.3 72.1 32.5 57.5 C 32.5 55.4 32.5 53.3 34.6 51.3 C 34.6 51.3 34.6 51.3 34.6 49.2 C 49.2 42.9 63.8 38.8 78.3 36.7 C 97.1 32.5 115.8 32.5 134.6 32.5 C 155.4 34.6 178.3 38.8 197.1 47.1 C 199.2 49.2 201.2 49.2 203.3 49.2 C 203.3 51.3 203.3 51.3 203.3 51.3 C 209.6 63.8 211.7 78.3 213.7 90.8 C 215.8 103.3 217.9 117.9 215.8 130.4 C 215.8 149.2 211.7 165.8 205.4 182.5 C 205.4 182.5 205.4 182.5 205.4 182.5 C 205.4 182.5 205.4 182.5 205.4 180.4 C 201.2 176.2 199.2 170.0 195.0 165.8 C 195.0 165.8 195.0 163.7 192.9 163.7 C 188.7 161.7 186.7 159.6 182.5 157.5 C 180.4 155.4 178.3 153.3 176.2 151.2 C 176.2 149.2 176.2 145.0 174.2 142.9 C 172.1 136.7 170.0 130.4 165.8 124.2 C 167.9 124.2 167.9 122.1 170.0 122.1 C 172.1 122.1 172.1 122.1 172.1 120.0 C 170.0 115.8 167.9 111.7 165.8 109.6 C 161.7 105.4 159.6 103.3 155.4 101.3 C 155.4 99.2 155.4 99.2 153.3 99.2 C 153.3 99.2 153.3 99.2 153.3 99.2 C 153.3 101.3 153.3 101.3 155.4 101.3 C 157.5 105.4 159.6 109.6 159.6 113.8 C 161.7 115.8 161.7 117.9 159.6 122.1 C 155.4 120.0 153.3 120.0 149.2 120.0 C 138.7 117.9 130.4 117.9 122.1 117.9 C 120.0 117.9 115.8 117.9 111.7 117.9 C 107.5 115.8 103.3 113.8 105.4 107.5 C 105.4 101.3 105.4 97.1 107.5 92.9 C 107.5 88.8 107.5 86.7 107.5 84.6 C 109.6 84.6 109.6 84.6 109.6 84.6 C 111.7 84.6 113.8 84.6 113.8 84.6 C 115.8 84.6 115.8 84.6 117.9 84.6 C 120.0 82.5 122.1 80.4 126.2 78.3 C 126.2 76.3 126.2 76.3 128.3 76.3 C 128.3 76.3 128.3 76.3 128.3 74.2 C 122.1 76.3 115.8 76.3 111.7 78.3 C 111.7 74.2 113.8 72.1 113.8 70.0 C 113.8 63.8 113.8 57.5 109.6 53.3 C 109.6 51.3 107.5 49.2 103.3 47.1 C 103.3 47.1 103.3 47.1 103.3 47.1 C 107.5 53.3 109.6 59.6 107.5 65.8 C 103.3 65.8 101.3 65.8 99.2 63.8 C 99.2 63.8 99.2 63.8 99.2 63.8 C 97.1 57.5 90.8 55.4 86.7 51.3 C 86.7 51.3 86.7 51.3 84.6 51.3';

export const body = document.getElementsByTagName('body')[0];
export const widgetHolder = document.createElement('div');

export const bubbleHolder = document.createElement('div');
export const chatBubble = document.createElement('button');
export const closeBubble = document.createElement('button');
export const notificationBubble = document.createElement('span');

export const setBubbleText = bubbleText => {
  if (isExpandedView(window.$chatwoot.type)) {
    const textNode = document.getElementById('woot-widget--expanded__text');
    textNode.innerText = bubbleText;
  }
};

export const createBubbleIcon = ({ className, path, target }) => {
  let bubbleClassName = `${className} woot-elements--${window.$chatwoot.position}`;
  const bubbleIcon = document.createElementNS(
    'http://www.w3.org/2000/svg',
    'svg'
  );
  bubbleIcon.setAttributeNS(null, 'id', 'woot-widget-bubble-icon');
  bubbleIcon.setAttributeNS(null, 'width', '40');
  bubbleIcon.setAttributeNS(null, 'height', '40');
  bubbleIcon.setAttributeNS(null, 'viewBox', '0 0 240 240');
  bubbleIcon.setAttributeNS(null, 'fill', 'none');
  bubbleIcon.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  const bubblePath = document.createElementNS(
    'http://www.w3.org/2000/svg',
    'path'
  );
  bubblePath.setAttributeNS(null, 'd', path);
  bubblePath.setAttributeNS(null, 'fill', '#FFFFFF');

  bubbleIcon.appendChild(bubblePath);
  target.appendChild(bubbleIcon);

  if (isExpandedView(window.$chatwoot.type)) {
    const textNode = document.createElement('div');
    textNode.id = 'woot-widget--expanded__text';
    textNode.innerText = '';
    target.appendChild(textNode);
    bubbleClassName += ' woot-widget--expanded';
  }

  target.className = bubbleClassName;
  target.title = 'Open chat window';
  return target;
};

export const createBubbleHolder = hideMessageBubble => {
  if (hideMessageBubble) {
    addClasses(bubbleHolder, 'woot-hidden');
  }
  addClasses(bubbleHolder, 'woot--bubble-holder');
  bubbleHolder.id = 'cw-bubble-holder';
  bubbleHolder.dataset.turboPermanent = true;
  body.appendChild(bubbleHolder);
};

const handleBubbleToggle = newIsOpen => {
  IFrameHelper.events.onBubbleToggle(newIsOpen);

  if (newIsOpen) {
    dispatchWindowEvent({ eventName: CHATWOOT_OPENED });
  } else {
    dispatchWindowEvent({ eventName: CHATWOOT_CLOSED });
    chatBubble.focus();
  }
};

export const onBubbleClick = (props = {}) => {
  const { toggleValue } = props;
  const { isOpen } = window.$chatwoot;
  if (isOpen === toggleValue) return;

  const newIsOpen = toggleValue === undefined ? !isOpen : toggleValue;
  window.$chatwoot.isOpen = newIsOpen;

  toggleClass(chatBubble, 'woot--hide');
  toggleClass(closeBubble, 'woot--hide');
  toggleClass(widgetHolder, 'woot--hide');

  handleBubbleToggle(newIsOpen);
};

export const onClickChatBubble = () => {
  bubbleHolder.addEventListener('click', onBubbleClick);
};

export const addUnreadClass = () => {
  const holderEl = document.querySelector('.woot-widget-holder');
  addClasses(holderEl, 'has-unread-view');
};

export const removeUnreadClass = () => {
  const holderEl = document.querySelector('.woot-widget-holder');
  removeClasses(holderEl, 'has-unread-view');
};
