const express = require('express')
const session = require('express-session')
const app = express()
const path = require('path')
const port = process.env.PORT || 4200
for (const key of ['SESSION_SECRET', 'ADMIN_USERNAME', 'ADMIN_PASSWORD', 'DB_USER', 'DB_PASSWORD']) {
  if (!process.env[key]) throw new Error(`Missing ${key}`)
}
app.use(express.static(path.join(__dirname, 'public')))
app.set('view engine', 'ejs')
app.use(express.urlencoded({ extended: false }))

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax' },
  })
)

const connection = require('mysql2').createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'blooddb',
})

app.get('/', (req, res) => {
  try {
    res.render('blood/index')
  } catch (error) {
    res.status(500).json(error.message)
  }
})
app.get('/donorform', (req, res) => {
  try {
    res.render('blood/donorform')
  } catch (error) {
    res.status(500).json(error.message)
  }
})
app.get('/patientform', (req, res) => {
  try {
    res.render('blood/patientform')
  } catch (error) {
    res.status(500).json(error.message)
  }
})
function register(table) {
  return (req, res) => {
    const fields = ['name', 'age', 'gender', 'blood_group', 'phone_number', 'email']
    const values = fields.map(field => req.body[field])
    if (values.some(value => typeof value !== 'string' || !value.trim()) ||
        !/^\d{1,3}$/.test(req.body.age) || Number(req.body.age) < 1) {
      return res.status(400).send('Please complete all fields with a valid age.')
    }
    connection.execute(
      `INSERT INTO ${table} (name, age, gender, blood_group, phone_number, email, address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [...values, ''],
      error => {
        if (error) return res.status(500).send('Registration could not be saved.')
        res.redirect(303, '/')
      }
    )
  }
}

app.post('/donorform', register('donors'))
app.post('/patientform', register('recipients'))

app.get('/adminlogin', (req, res) => {
  try {
    if (!req.session.isAuthenticated) {
      const errorMessage = ''
      res.render('blood/adminlogin', { errorMessage })
    } else {
      res.redirect('admindashboard')
    }
  } catch (error) {
    res.status(500).json(error.message)
  }
})
app.post('/adminlogin', (req, res) => {
  if (req.body.username === process.env.ADMIN_USERNAME && req.body.password === process.env.ADMIN_PASSWORD) {
    req.session.regenerate(error => {
      if (error) return res.sendStatus(500)
      req.session.isAuthenticated = true
      res.redirect('/admindashboard')
    })
  } else {
    const errorMessage = 'Invalid username or password'
    res.render('blood/adminlogin', { errorMessage })
  }
})
app.get('/admindashboard', (req, res) => {
  if (!req.session.isAuthenticated) {
    res.redirect('/adminlogin')
  } else {
    connection.query(
      'SELECT blood_group,count(*) from blood_donations group by blood_group',
      (error, results1, fields) => {
        if (error) {
          return res.status(500).send('Unable to load records.')
        } else {
          const groups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
          const results = groups.map(blood_group =>
            results1.find(row => row.blood_group === blood_group) ||
            { blood_group, 'count(*)': 0 }
          )
          res.render('blood/admindashboard', { results })
        }
      }
    )
  }
})
app.get('/admindonordetail', (req, res) => {
  if (!req.session.isAuthenticated) {
    res.redirect('/adminlogin')
  } else {
    connection.query('SELECT * from donors', (error, results1, fields) => {
      if (error) {
        return res.status(500).send('Unable to load records.')
      } else {
        let results = results1
        res.render('blood/admindonordetail', { results })
      }
    })
  }
})
app.get('/adminpatientdetail', (req, res) => {
  if (!req.session.isAuthenticated) {
    res.redirect('/adminlogin')
  } else {
    connection.query('SELECT * from recipients', (error, results1, fields) => {
      if (error) {
        return res.status(500).send('Unable to load records.')
      } else {
        let results = results1
        res.render('blood/adminpatientdetail', { results })
      }
    })
  }
})
app.get('/logout', (req, res) => {
  req.session.isAuthenticated = false
  res.redirect('/')
})

app.listen(process.env.PORT || port, () => {
  console.log(`Server is listening at http://localhost:${port} `)
})
