const API_URL = 'http://localhost:3000'

// REGISTRO
const registerForm = document.getElementById('registerForm')

if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault()

    const username = document.getElementById('username').value
    const password = document.getElementById('password').value

    const res = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })

    const data = await res.json()
    document.getElementById('mensaje').innerText = data.mensaje || data.error
  })
}

//  LOGIN
const loginForm = document.getElementById('loginForm')

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault()

    const username = document.getElementById('username').value
    const password = document.getElementById('password').value

    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })

    const data = await res.json()

    if (data.token) {
      //  Guardar token
      localStorage.setItem('token', data.token)
      document.getElementById('mensaje').innerText = 'Login exitoso'
    } else {
      document.getElementById('mensaje').innerText = data.error
    }
  })
}

// PERFIL (ruta protegida)
const perfilBtn = document.getElementById('perfilBtn')

if (perfilBtn) {
  perfilBtn.addEventListener('click', async () => {
    //console.log('CLICK PERFIL 🔥') debug
    const token = localStorage.getItem('token')
    //console.log('TOKEN:', token) debug

    const res = await fetch(`${API_URL}/perfil`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    const data = await res.json()
    //console.log('RESPUESTA:', data) debug
    if (data.usuario) {
      document.getElementById('mensaje').innerText = `
${data.mensaje}
Usuario: ${data.usuario.username}
Rol: ${data.usuario.rol}
`
    } else {
      document.getElementById('mensaje').innerText = 
      data.mensaje || data.error
    }
  })
}
