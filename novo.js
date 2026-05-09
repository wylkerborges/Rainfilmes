const SUPABASE_URL =
'https://zjihyysqeitqsqpsdswc.supabase.co'

const SUPABASE_KEY =
'sb_publishable_ydZeGYAU-F2BofEuaeq3VQ_IndddpAm'

const supabaseClient =
supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
)

// =========================
// ADMIN
// =========================

const ADMIN_EMAIL =
'wylkerbnss@gmail.com'

// =========================
// ELEMENTOS
// =========================

const filmesDiv =
document.getElementById('filmes')

const mensagensDiv =
document.getElementById('mensagens')

const continuarDiv =
document.getElementById(
  'continuarAssistindo'
)

const favoritosDiv =
document.getElementById(
  'favoritosLista'
)

// =========================
// VARIÁVEIS
// =========================

let usuarioAtual = null

let filmesCache = []

let categoriaAtual = 'todos'

let modoAdminExcluir = false

// =========================
// LOGIN
// =========================

async function verificarLogin(){

  const { data } =
  await supabaseClient
  .auth
  .getUser()

  if(data.user){

    usuarioAtual = data.user

    mostrarUsuario()

    verificarAdmin()

    carregarFavoritos()

    carregarContinuar()

  }

}

// =========================
// MOSTRAR USER
// =========================

function mostrarUsuario(){

  document.getElementById(
    'loginButton'
  ).style.display = 'none'

  document.getElementById(
    'menuUser'
  ).style.display = 'flex'

  document.getElementById(
    'userEmail'
  ).innerText =
  usuarioAtual.email

}

// =========================
// MENU USER
// =========================

function toggleMenu(){

  const menu =
  document.getElementById(
    'dropdownUser'
  )

  if(menu.style.display === 'flex'){

    menu.style.display = 'none'

  }else{

    menu.style.display = 'flex'

  }

}

// =========================
// ADMIN
// =========================

function verificarAdmin(){

  const painel =
  document.getElementById(
    'adminPanel'
  )

  if(
    usuarioAtual &&
    usuarioAtual.email ===
    ADMIN_EMAIL
  ){

    painel.style.display = 'block'

  }else{

    painel.style.display = 'none'

  }

}

// =========================
// LOGIN MODAL
// =========================

function abrirLogin(){

  document.getElementById(
    'loginModal'
  ).style.display = 'flex'

}

function fecharLogin(){

  document.getElementById(
    'loginModal'
  ).style.display = 'none'

}

// =========================
// TROCAR LOGIN/CADASTRO
// =========================

function mostrarCriarConta(){

  document.getElementById(
    'loginBox'
  ).style.display = 'none'

  document.getElementById(
    'registerBox'
  ).style.display = 'block'

}

function mostrarLogin(){

  document.getElementById(
    'loginBox'
  ).style.display = 'block'

  document.getElementById(
    'registerBox'
  ).style.display = 'none'

}

// =========================
// LOGIN
// =========================

async function fazerLogin(){

  const email =
  document.getElementById(
    'email'
  ).value.trim()

  const senha =
  document.getElementById(
    'senha'
  ).value.trim()

  const { data, error } =
  await supabaseClient.auth
  .signInWithPassword({

    email,
    password:senha

  })

  if(error){

    alert(error.message)

    return

  }

  usuarioAtual = data.user

  mostrarUsuario()

  verificarAdmin()

  carregarFavoritos()

  carregarContinuar()

  fecharLogin()

}

// =========================
// CRIAR CONTA
// =========================

async function criarConta(){

  const email =
  document.getElementById(
    'emailCadastro'
  ).value.trim()

  const senha =
  document.getElementById(
    'senhaCadastro'
  ).value.trim()

  const { data, error } =
  await supabaseClient.auth
  .signUp({

    email,
    password:senha

  })

  if(error){

    alert(error.message)

    return

  }

  usuarioAtual = data.user

  mostrarUsuario()

  verificarAdmin()

  fecharLogin()

}

// =========================
// LOGOUT
// =========================

async function logout(){

  await supabaseClient.auth
  .signOut()

  location.reload()

}

// =========================
// CARREGAR FILMES
// =========================

async function carregarFilmes(){

  const { data, error } =
  await supabaseClient
  .from('filmes')
  .select('*')
  .order('id',{

    ascending:false

  })

  if(error){

    console.log(error)

    return

  }

  filmesCache = data

  aplicarFiltros()

}

// =========================
// RENDER FILMES
// =========================

function renderFilmes(lista){

  filmesDiv.innerHTML = ''

  lista.forEach(filme => {

    filmesDiv.innerHTML += `

    <div class="card">

      <img src="${filme.capa}">

      <div class="info">

        <h3>
          ${filme.titulo}
        </h3>

        <p>
          ${filme.descricao || ''}
        </p>

        <div class="card-buttons">

          <button
            class="btn-assistir"
            onclick="
            abrirCinema(
              '${filme.video}',
              '${filme.capa}',
              '${filme.titulo}'
            )
            ">

            ▶ Assistir

          </button>

          <button
            class="btn-favorito"
            onclick="
            favoritarFilme(
              ${filme.id}
            )
            ">

            ❤️

          </button>

        </div>

        ${
          usuarioAtual &&
          usuarioAtual.email ===
          ADMIN_EMAIL &&
          modoAdminExcluir

          ?

          `
          <button
            class="btn-excluir"
            onclick="
            excluirFilme(
              ${filme.id}
            )
            ">

            🗑 Excluir

          </button>
          `

          :

          ''
        }

      </div>

    </div>

    `

  })

}

// =========================
// FAVORITOS
// =========================

async function favoritarFilme(
  filmeId
){

  if(!usuarioAtual){

    alert(
      'Faça login'
    )

    return

  }

  await supabaseClient
  .from('favoritos')
  .insert([

    {
      usuario:
      usuarioAtual.email,

      filme_id:filmeId
    }

  ])

  alert(
    'Adicionado aos favoritos'
  )

  carregarFavoritos()

}

// =========================
// CARREGAR FAVORITOS
// =========================

async function carregarFavoritos(){

  if(!usuarioAtual) return

  const { data } =
  await supabaseClient
  .from('favoritos')
  .select('*')
  .eq(
    'usuario',
    usuarioAtual.email
  )

  favoritosDiv.innerHTML = ''

  data.forEach(fav => {

    const filme =
    filmesCache.find(
      f => f.id === fav.filme_id
    )

    if(!filme) return

    favoritosDiv.innerHTML += `

    <div class="card mini-card">

      <img src="${filme.capa}">

      <div class="info">

        <h3>
          ${filme.titulo}
        </h3>

      </div>

    </div>

    `

  })

}

// =========================
// CONTINUAR ASSISTINDO
// =========================

async function salvarContinuar(
  video,
  tempo,
  capa,
  titulo
){

  if(!usuarioAtual) return

  await supabaseClient
  .from('continuar')
  .upsert([

    {
      usuario:
      usuarioAtual.email,

      video,
      tempo,
      capa,
      titulo
    }

  ])

}

// =========================
// CARREGAR CONTINUAR
// =========================

async function carregarContinuar(){

  if(!usuarioAtual) return

  const { data } =
  await supabaseClient
  .from('continuar')
  .select('*')
  .eq(
    'usuario',
    usuarioAtual.email
  )

  continuarDiv.innerHTML = ''

  data.forEach(item => {

    continuarDiv.innerHTML += `

    <div
      class="card mini-card"
      onclick="
      abrirCinema(
        '${item.video}',
        '${item.capa}',
        '${item.titulo}',
        ${item.tempo}
      )
      ">

      <img src="${item.capa}">

      <div class="info">

        <h3>
          ${item.titulo}
        </h3>

        <p>
          ▶ Continuar
        </p>

      </div>

    </div>

    `

  })

}

// =========================
// PLAYER
// =========================

function abrirCinema(
  video,
  capa='',
  titulo='',
  tempo=0
){

  const modal =
  document.getElementById(
    'cinemaModal'
  )

  const player =
  document.getElementById(
    'cinemaPlayer'
  )

  player.src = video

  modal.style.display = 'flex'

  player.currentTime = tempo

  player.onloadedmetadata =
  () => {

    player.currentTime = tempo

  }

  setInterval(() => {

    salvarContinuar(
      video,
      parseInt(
        player.currentTime
      ),
      capa,
      titulo
    )

  },5000)

}

// =========================
// FECHAR PLAYER
// =========================

function fecharCinema(){

  const modal =
  document.getElementById(
    'cinemaModal'
  )

  const player =
  document.getElementById(
    'cinemaPlayer'
  )

  player.pause()

  player.src = ''

  modal.style.display = 'none'

}

// =========================
// FILTROS
// =========================

function aplicarFiltros(){

  const texto =
  document.getElementById(
    'searchInput'
  ).value.toLowerCase()

  let lista = filmesCache

  if(categoriaAtual !== 'todos'){

    lista = lista.filter(f =>

      f.categoria &&
      f.categoria
      .toLowerCase() ===
      categoriaAtual

    )

  }

  if(texto !== ''){

    lista = lista.filter(f =>

      f.titulo &&
      f.titulo
      .toLowerCase()
      .includes(texto)

    )

  }

  renderFilmes(lista)

}

// =========================
// CATEGORIAS
// =========================

function filtrarCategoria(cat){

  categoriaAtual = cat

  aplicarFiltros()

}

// =========================
// MODO EXCLUIR
// =========================

function modoExcluir(){

  modoAdminExcluir =
  !modoAdminExcluir

  aplicarFiltros()

}

// =========================
// EXCLUIR FILME
// =========================

async function excluirFilme(id){

  const ok =
  confirm(
    'Excluir filme?'
  )

  if(!ok) return

  await supabaseClient
  .from('filmes')
  .delete()
  .eq('id', id)

  carregarFilmes()

}

// =========================
// ADICIONAR FILME
// =========================

async function adicionarFilme(){

  const titulo =
  document.getElementById(
    'adminTitulo'
  ).value

  const descricao =
  document.getElementById(
    'adminDescricao'
  ).value

  const categoria =
  document.getElementById(
    'adminCategoria'
  ).value

  const capaFile =
  document.getElementById(
    'adminCapaFile'
  ).files[0]

  const videoFile =
  document.getElementById(
    'adminVideoFile'
  ).files[0]

  const capaNome =
  Date.now() +
  capaFile.name

  await supabaseClient
  .storage
  .from('capas')
  .upload(
    capaNome,
    capaFile
  )

  const capaURL =
  supabaseClient.storage
  .from('capas')
  .getPublicUrl(capaNome)
  .data.publicUrl

  const videoNome =
  Date.now() +
  videoFile.name

  await supabaseClient
  .storage
  .from('videos')
  .upload(
    videoNome,
    videoFile
  )

  const videoURL =
  supabaseClient.storage
  .from('videos')
  .getPublicUrl(videoNome)
  .data.publicUrl

  await supabaseClient
  .from('filmes')
  .insert([

    {
      titulo,
      descricao,
      categoria,
      capa:capaURL,
      video:videoURL
    }

  ])

  carregarFilmes()

}

// =========================
// CHAT
// =========================

async function carregarMensagens(){

  const { data } =
  await supabaseClient
  .from('mensagens')
  .select('*')
  .order(
    'created_at',
    {
      ascending:true
    }
  )

  mensagensDiv.innerHTML = ''

  data.forEach(msg => {

    mensagensDiv.innerHTML += `

    <div class="msg">

      <strong>
        ${msg.usuario}
      </strong>

      <p>
        ${msg.texto}
      </p>

    </div>

    `

  })

}

// =========================
// ENVIAR MSG
// =========================

async function enviarMensagem(){

  const texto =
  document.getElementById(
    'texto'
  ).value.trim()

  if(!usuarioAtual){

    alert(
      'Faça login'
    )

    return

  }

  await supabaseClient
  .from('mensagens')
  .insert([

    {
      texto,
      usuario:
      usuarioAtual.email
    }

  ])

  document.getElementById(
    'texto'
  ).value = ''

  carregarMensagens()

}

// =========================
// SCROLL
// =========================

function scrollFilmes(){

  document.getElementById(
    'filmes'
  ).scrollIntoView({

    behavior:'smooth'

  })

}

// =========================
// EVENTOS
// =========================

document.addEventListener(
  'DOMContentLoaded',

  () => {

    const input =
    document.getElementById(
      'searchInput'
    )

    input.addEventListener(
      'input',
      aplicarFiltros
    )

  }

)

// =========================
// INICIAR
// =========================

verificarLogin()

carregarFilmes()

carregarMensagens()

setInterval(
  carregarMensagens,
  2000
)