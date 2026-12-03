import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase/config.js';
const ready=SUPABASE_URL.startsWith('https://')&&!SUPABASE_URL.includes('YOUR_PROJECT')&&!SUPABASE_ANON_KEY.includes('YOUR_');
const supabase=ready?createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
const $=s=>document.querySelector(s);$('#year').textContent=new Date().getFullYear();
function setWhatsApp(number){const link=$('#whatsapp-link');const digits=(number||'').replace(/\D/g,'');if(digits){link.href=`https://wa.me/${digits}?text=${encodeURIComponent('Hi FIG! I would like to know more.')}`;link.classList.remove('hidden')}else link.classList.add('hidden')}
function safeImage(url){return url||'assets/hero-food.svg'}
if(!supabase){$('#products').innerHTML='<div class="empty-state">Connect your Supabase project to publish your FIG menu.</div>';setWhatsApp('');}
else{
 const {data:{subscription}}=supabase.auth.onAuthStateChange(()=>{}); void subscription;
 async function load(){const [{data:cats},{data:items},{data:settings}]=await Promise.all([supabase.from('categories').select('*').eq('active',true).order('sort_order'),supabase.from('products').select('*, categories(name)').eq('active',true).order('sort_order'),supabase.from('site_settings').select('*').eq('id',1).maybeSingle()]);
  if(settings){setWhatsApp(settings.whatsapp_number);if(settings.logo_url)document.querySelectorAll('.brand-logo').forEach(x=>x.src=settings.logo_url);if(settings.hero_image_url)$('#hero-image').src=settings.hero_image_url;if(settings.about_image_url)$('#about-image').src=settings.about_image_url;}
  const categoryBox=$('#categories');categoryBox.innerHTML='<button class="category-chip active" data-category="all">Everything</button>';
  (cats||[]).forEach(c=>{const b=document.createElement('button');b.className='category-chip';b.dataset.category=c.id;b.title=c.description||'';if(c.image_url){const image=document.createElement('img');image.className='category-thumb';image.src=c.image_url;image.alt='';b.append(image)}const label=document.createElement('span');label.textContent=c.name;b.append(label);categoryBox.append(b)});
  const productBox=$('#products');const all=items||[];function draw(filter='all'){const shown=filter==='all'?all:all.filter(x=>x.category_id===filter);productBox.innerHTML='';if(!shown.length){productBox.innerHTML='<div class="empty-state">A delicious menu is on its way.</div>';return}shown.forEach(p=>{const card=document.createElement('article');card.className='product-card';const img=document.createElement('img');img.src=safeImage(p.image_url);img.alt=p.name;img.loading='lazy';const info=document.createElement('div');info.className='product-info';const h=document.createElement('h3');h.textContent=p.name;const d=document.createElement('p');d.textContent=p.description||'';info.append(h,d);card.append(img,info);productBox.append(card)})}
  categoryBox.addEventListener('click',e=>{const b=e.target.closest('.category-chip');if(!b)return;categoryBox.querySelectorAll('.category-chip').forEach(x=>x.classList.toggle('active',x===b));draw(b.dataset.category)});draw();
 }
 load().catch(e=>console.error('FIG content could not load',e));
}
