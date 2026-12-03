import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase/config.js';

const ready=SUPABASE_URL.startsWith('https://')&&!SUPABASE_URL.includes('YOUR_PROJECT')&&!SUPABASE_ANON_KEY.includes('YOUR_');
const supabase=ready?createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
const $=s=>document.querySelector(s);$('#year').textContent=new Date().getFullYear();
let whatsappDigits='';let galleryPhotos=[];let galleryIndex=0;
const fallbackImage='assets/hero-food.svg';
const icons={
 Instagram:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="18" cy="6" r=".8" class="icon-fill"/></svg>',
 Facebook:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 21v-8h3l.5-3H14V8.1c0-.9.3-1.6 1.7-1.6h1.9V3.8c-.3 0-1.5-.2-2.8-.2-2.8 0-4.7 1.7-4.7 4.8V10H7v3h3v8z"/></svg>',
 TikTok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h3c.2 2.2 1.5 3.6 4 3.8v3.1a9 9 0 0 1-4-1.2v6.5a5.8 5.8 0 1 1-5.8-5.8c.4 0 .8 0 1.2.1v3.3a2.7 2.7 0 1 0 1.6 2.5z"/></svg>',
 YouTube:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7a3 3 0 0 0-2.1-2.1C19 4.4 12 4.4 12 4.4s-7 0-8.9.5A3 3 0 0 0 1 7a31 31 0 0 0-.5 5 31 31 0 0 0 .5 5 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5A3 3 0 0 0 23 17a31 31 0 0 0 .5-5 31 31 0 0 0-.5-5ZM9.6 15.3V8.7l5.8 3.3z"/></svg>'
};
function waUrl(message){return whatsappDigits?`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`:''}
function setWhatsApp(number){whatsappDigits=(number||'').replace(/\D/g,'');const link=$('#whatsapp-link');const href=waUrl('Hi FIG! I would like to know more.');if(href){link.href=href;link.classList.remove('hidden')}else link.classList.add('hidden')}
function productPhotos(p){return [...new Set([...(Array.isArray(p.image_urls)?p.image_urls:[]),p.image_url].filter(Boolean))]}
function safeHref(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:null}catch{return null}}
function renderFooter(settings){
 const contact=$('#footer-contact');contact.replaceChildren();
 if(settings.contact_note){const note=document.createElement('p');note.className='footer-note';note.textContent=settings.contact_note;contact.append(note)}
 if(settings.contact_phone){const a=document.createElement('a');a.href=`tel:${settings.contact_phone.replace(/[^+\d]/g,'')}`;a.textContent=settings.contact_phone;contact.append(a)}
 if(settings.contact_email){const a=document.createElement('a');a.href=`mailto:${settings.contact_email}`;a.textContent=settings.contact_email;contact.append(a)}
 if(settings.contact_address){const address=document.createElement('p');address.textContent=settings.contact_address;contact.append(address)}
 contact.classList.toggle('hidden',!contact.childElementCount);
 const social=$('#footer-social');social.replaceChildren();
 for(const [key,label] of [['social_instagram','Instagram'],['social_facebook','Facebook'],['social_tiktok','TikTok'],['social_youtube','YouTube']]){const href=safeHref(settings[key]);if(!href)continue;const a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',label);a.title=label;a.innerHTML=icons[label];social.append(a)}
 social.classList.toggle('hidden',!social.childElementCount);
}
function showGalleryImage(){const image=$('#dialog-image');image.src=galleryPhotos[galleryIndex]||fallbackImage;image.alt=$('#dialog-name').textContent;$('#gallery-count').textContent=galleryPhotos.length>1?`${galleryIndex+1} / ${galleryPhotos.length}`:'';$('#gallery-prev').classList.toggle('hidden',galleryPhotos.length<2);$('#gallery-next').classList.toggle('hidden',galleryPhotos.length<2)}
function openProduct(product){galleryPhotos=productPhotos(product);galleryIndex=0;$('#dialog-name').textContent=product.name;$('#dialog-description').textContent=product.description||'';showGalleryImage();const link=$('#product-whatsapp');const href=waUrl(`Hi FIG! I would like to ask about ${product.name}.`);if(href){link.href=href;link.classList.remove('hidden')}else link.classList.add('hidden');$('#product-dialog').showModal()}
$('#dialog-close').addEventListener('click',()=>$('#product-dialog').close());
$('#gallery-prev').addEventListener('click',()=>{galleryIndex=(galleryIndex-1+galleryPhotos.length)%galleryPhotos.length;showGalleryImage()});
$('#gallery-next').addEventListener('click',()=>{galleryIndex=(galleryIndex+1)%galleryPhotos.length;showGalleryImage()});
$('#product-dialog').addEventListener('click',e=>{if(e.target===$('#product-dialog'))$('#product-dialog').close()});
if(!supabase){$('#products').innerHTML='<div class="empty-state">Connect your Supabase project to publish your FIG menu.</div>';setWhatsApp('');}
else{
 const {data:{subscription}}=supabase.auth.onAuthStateChange(()=>{});void subscription;
 async function load(){const [{data:cats},{data:items},{data:settings}]=await Promise.all([supabase.from('categories').select('*').eq('active',true).order('sort_order'),supabase.from('products').select('*, categories(name)').eq('active',true).order('sort_order'),supabase.from('site_settings').select('*').eq('id',1).maybeSingle()]);
  if(settings){setWhatsApp(settings.whatsapp_number);renderFooter(settings);if(settings.logo_url)document.querySelectorAll('.brand-logo').forEach(x=>x.src=settings.logo_url);if(settings.hero_image_url)$('#hero-image').src=settings.hero_image_url;if(settings.about_image_url)$('#about-image').src=settings.about_image_url;}
  const categoryBox=$('#categories');categoryBox.innerHTML='<button class="category-chip active" data-category="all">Everything</button>';
  (cats||[]).forEach(c=>{const b=document.createElement('button');b.className='category-chip';b.dataset.category=c.id;b.title=c.description||'';if(c.image_url){const image=document.createElement('img');image.className='category-thumb';image.src=c.image_url;image.alt='';b.append(image)}const label=document.createElement('span');label.textContent=c.name;b.append(label);categoryBox.append(b)});
  const productBox=$('#products');const all=items||[];function draw(filter='all'){const shown=filter==='all'?all:all.filter(x=>x.category_id===filter);productBox.innerHTML='';if(!shown.length){productBox.innerHTML='<div class="empty-state">A delicious menu is on its way.</div>';return}shown.forEach(p=>{const card=document.createElement('article');card.className='product-card product-card-clickable';card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label',`View ${p.name} details and pictures`);card.addEventListener('click',()=>openProduct(p));card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProduct(p)}});const images=productPhotos(p);const img=document.createElement('img');img.src=images[0]||fallbackImage;img.alt=p.name;img.loading='lazy';card.append(img);if(images.length>1){const badge=document.createElement('span');badge.className='photo-count';badge.textContent=`＋${images.length-1} photos`;card.append(badge)}const info=document.createElement('div');info.className='product-info';const h=document.createElement('h3');h.textContent=p.name;const d=document.createElement('p');d.textContent=p.description||'';info.append(h,d);card.append(info);productBox.append(card)})}
  categoryBox.addEventListener('click',e=>{const b=e.target.closest('.category-chip');if(!b)return;categoryBox.querySelectorAll('.category-chip').forEach(x=>x.classList.toggle('active',x===b));draw(b.dataset.category)});draw();
 }
 load().catch(e=>console.error('FIG content could not load',e));
}
