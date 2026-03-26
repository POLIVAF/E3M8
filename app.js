import express from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

dotenv.config()

// Configuración path
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

// Middleware 
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

// variables
const PORT = process.env.PORT || 3000
const SECRET_KEY = process.env.JWT_SECRET

// "DB"
const users = []

app.post('/register', async (req, res) => {
  try {
    console.log('Usuarios registrados:', users)
    const { username, password } = req.body

    // 🔍 Validación básica
    if (!username || !password) {
      return res.status(400).json({ error: 'Datos obligatorios' })
    }

    // Verificar si existe con .some para validar existencia true/false "se recomienda"
    // Verificar si existe con .find para obtener datos del usuario "no se recomienda"
    const userExists = users.some(u => u.username === username)
    if (userExists) {
      return res.status(409).json({ error: 'Usuario ya existe' })
    }

    //  Hash de contraseña
    const hashedPassword = await bcrypt.hash(password, 10)

    //  Guardar usuario
    const newUser = {
      id: users.length + 1,
      username,
      password: hashedPassword,
      rol: 'usuario'
    }

    users.push(newUser)

    console.log('Usuarios registrados:', users)

    res.status(201).json({ mensaje: 'Usuario registrado correctamente' })

  } catch (error) {
    res.status(500).json({ error: 'Error del servidor' })
  }
})

app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body

    // 🔍 Buscar usuario
    const user = users.find(u => u.username === username)

    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    // Comparar password
    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    // Generar token
    const payload = {
      id: user.id,
      username: user.username,
      rol: 'usuario'
    }

    const token = jwt.sign(payload, SECRET_KEY, {
      expiresIn: '1h'
    })

    res.json({ token })

  } catch (error) {
    res.status(500).json({ error: 'Error del servidor' })
  }
})

function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader) {
    return res.status(401).json({ error: 'Token requerido' })
  }
  // Validar existencia y formato
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token requerido' })
  }

  const token = authHeader.split(' ')[1]

  try {
    // Verificar token
    const payloadDecodificado = jwt.verify(token, SECRET_KEY)

    // Guardar datos del usuario
    req.usuario = payloadDecodificado

    next() // 👉 continuar a la ruta

  } catch (error) {
    return res.status(403).json({ error: 'Token inválido o expirado' })
    // status(401) cuando no hay token
    // status(403) cuando el token es inválido
  }
}

// perfil
app.get('/perfil', verificarToken, (req, res) => {
  return res.status(200).json({
    mensaje: 'Acceso concedido al perfil',
    usuario: req.usuario
  })
})

// users
app.get('/users', verificarToken, (req, res) => {
  return res.status(200).json({
    usuario: req.usuario,
    users: users.map(u => ({ id: u.id, username: u.username, rol: u.rol }))
  })
})

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' })
})  
// servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor: http://localhost:${PORT}`)
  console.log(`📝 Registro: http://localhost:${PORT}/register.html`)
  console.log(`🔐 Login: http://localhost:${PORT}/login.html`)
  console.log(`🔒 Perfil (requiere token): http://localhost:${PORT}/perfil`)
})