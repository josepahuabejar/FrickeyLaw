// Runs the inner pages. The home pages use main.js.
import { tags, menu, contactForm } from './common.js';
tags(); menu(); contactForm();
const past = () => document.querySelector('.bar').classList.toggle('on', scrollY > innerHeight * .5);
addEventListener('scroll', past, { passive: true }); past();
