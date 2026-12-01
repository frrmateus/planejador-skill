// Validador da pesquisa por cliente (formato da seção 10.3 da especificação).
// Uso: node validar.mjs <arquivo.json> <pasta-imagens>
//      node validar.mjs <arquivo.json> --so-blob   (depois de enviar as imagens: só /_blob/ passa)
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const FORMATOS = ['Reels', 'Carrossel', 'Post estático'];
const CHAVES_URL = new Set(['url', 'pinterest']);
const NUMEROS = ['curtidas', 'comentarios', 'views', 'seguidores'];
const MAX_BYTES = 250 * 1024;

const texto = (v) => typeof v === 'string' && v.trim() !== '';
const https = (v) => typeof v === 'string' && v.startsWith('https://');
const objeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export function validarPesquisa(obj, { imagens = new Set(), soBlob = false } = {}) {
  const erros = [];
  const erro = (caminho, msg) => erros.push(`${caminho}: ${msg}`);

  if (!objeto(obj)) return { ok: false, erros: ['(raiz): precisa ser um objeto'] };

  const bytes = Buffer.byteLength(JSON.stringify(obj), 'utf8');
  if (bytes > MAX_BYTES) erro('(raiz)', `pesquisa com ${Math.round(bytes / 1024)} KiB passa do limite de 250 KiB`);

  // Obrigatórios
  if (!texto(obj.coletado) || !/^\d{2}\/\d{2}\/\d{4}$/.test(obj.coletado)) erro('coletado', 'obrigatório, no formato dd/mm/aaaa');
  if (!texto(obj.amostra)) erro('amostra', 'obrigatório (janela de datas e tamanho da amostra)');
  if (!Array.isArray(obj.achados) || obj.achados.length < 1) erro('achados', 'precisa ter pelo menos 1 achado');
  else obj.achados.forEach((a, i) => { if (!texto(a)) erro(`achados[${i}]`, 'precisa ser texto'); });

  if (!Array.isArray(obj.posts) || obj.posts.length < 1) erro('posts', 'precisa ter pelo menos 1 post');
  else {
    obj.posts.forEach((p, i) => {
      const c = `posts[${i}]`;
      if (!objeto(p)) return erro(c, 'precisa ser um objeto');
      for (const k of ['titulo', 'dono', 'data', 'url']) if (!texto(p[k])) erro(`${c}.${k}`, 'obrigatório');
      if (!FORMATOS.includes(p.formato)) erro(`${c}.formato`, `precisa ser um de: ${FORMATOS.join(', ')}`);
    });
  }

  if (!objeto(obj.cliente) || !objeto(obj.cliente.marca) || !texto(obj.cliente.marca.origem)) {
    erro('cliente.marca.origem', 'obrigatório (de onde veio a estimativa da marca, com data)');
  }

  // Imagens
  const imagem = (caminho, v) => {
    if (v === undefined || v === null) return;
    if (typeof v !== 'string') return erro(caminho, 'imagem precisa ser texto');
    if (v.startsWith('/_blob/')) return;
    if (soBlob) return erro(caminho, `imagem "${v}" ainda não foi enviada: precisa ser /_blob/<id>`);
    if (imagens.has(v)) return;
    erro(caminho, `imagem "${v}" não existe na pasta de imagens e não começa com /_blob/`);
  };
  (Array.isArray(obj.posts) ? obj.posts : []).forEach((p, i) => objeto(p) && imagem(`posts[${i}].img`, p.img));
  if (Array.isArray(obj.concorrentes)) {
    obj.concorrentes.forEach((c, i) => {
      if (!objeto(c)) return;
      imagem(`concorrentes[${i}].avatar`, c.avatar);
      (Array.isArray(c.posts) ? c.posts : []).forEach((p, j) => objeto(p) && imagem(`concorrentes[${i}].posts[${j}].img`, p.img));
    });
  }
  if (objeto(obj.cliente)) {
    imagem('cliente.logo', obj.cliente.logo);
    imagem('cliente.postBase', obj.cliente.postBase);
  }
  if (objeto(obj.refs)) {
    for (const [k, r] of Object.entries(obj.refs)) {
      if (objeto(r) && Array.isArray(r.imgs)) r.imgs.forEach((v, i) => imagem(`refs.${k}.imgs[${i}]`, v));
    }
  }

  // URLs: chaves url/pinterest em qualquer nível, mapas[][1] e refs.*.videos[][1]
  const url = (caminho, v) => { if (!https(v)) erro(caminho, 'precisa começar com https://'); };
  const andar = (v, caminho) => {
    if (Array.isArray(v)) v.forEach((x, i) => andar(x, `${caminho}[${i}]`));
    else if (objeto(v)) {
      for (const [k, x] of Object.entries(v)) {
        const c = caminho ? `${caminho}.${k}` : k;
        if (CHAVES_URL.has(k) && typeof x === 'string') url(c, x);
        else if (CHAVES_URL.has(k) && x !== undefined && x !== null) erro(c, 'precisa ser texto começando com https://');
        else andar(x, c);
      }
    }
  };
  andar(obj, '');
  if (objeto(obj.mercado) && Array.isArray(obj.mercado.mapas)) {
    obj.mercado.mapas.forEach((m, i) => url(`mercado.mapas[${i}][1]`, Array.isArray(m) ? m[1] : undefined));
  }
  if (objeto(obj.refs)) {
    for (const [k, r] of Object.entries(obj.refs)) {
      if (objeto(r) && Array.isArray(r.videos)) r.videos.forEach((m, i) => url(`refs.${k}.videos[${i}][1]`, Array.isArray(m) ? m[1] : undefined));
    }
  }

  // Números: número ou ausente, nunca texto
  const numeros = (caminho, o) => {
    if (!objeto(o)) return;
    for (const k of NUMEROS) {
      if (o[k] !== undefined && (typeof o[k] !== 'number' || !Number.isFinite(o[k]))) {
        erro(`${caminho}.${k}`, 'precisa ser número (ou ficar ausente), nunca texto');
      }
    }
  };
  (Array.isArray(obj.posts) ? obj.posts : []).forEach((p, i) => numeros(`posts[${i}]`, p));
  (Array.isArray(obj.concorrentes) ? obj.concorrentes : []).forEach((c, i) => {
    numeros(`concorrentes[${i}]`, c);
    (Array.isArray(c?.posts) ? c.posts : []).forEach((p, j) => numeros(`concorrentes[${i}].posts[${j}]`, p));
  });
  numeros('cliente', obj.cliente);

  return { ok: erros.length === 0, erros };
}

// CLI
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const soBlob = args.includes('--so-blob');
  const [arquivo, pasta] = args.filter((a) => a !== '--so-blob');
  if (!arquivo || (!pasta && !soBlob)) {
    console.error('Uso: node validar.mjs <arquivo.json> <pasta-imagens> | node validar.mjs <arquivo.json> --so-blob');
    process.exit(2);
  }
  let obj;
  try { obj = JSON.parse(readFileSync(arquivo, 'utf8')); } catch (e) {
    console.error(`${arquivo}: JSON inválido (${e.message})`);
    process.exit(1);
  }
  const imagens = pasta ? new Set(readdirSync(pasta)) : new Set();
  const { ok, erros } = validarPesquisa(obj, { imagens, soBlob });
  if (ok) console.log('OK: pesquisa válida.');
  else { console.error(erros.join('\n')); process.exit(1); }
}
