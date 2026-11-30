import {setupPrototypeAnnotations,bindAnnotationSwitch} from './prototype-annotations.js?v=4';
setupPrototypeAnnotations();
bindAnnotationSwitch(document.querySelector('#glass-tabbar-switch'),enabled=>{
  document.querySelector('#phone').toggleAttribute('data-glass-tabbar',enabled);
});
