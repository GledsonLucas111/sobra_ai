/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

const UsersController = () => import('#controllers/users_controller')
const SessionController = () => import('#controllers/session_controller')
const CategoriasController = () => import('#controllers/categorias_controller')
const LancamentosController = () => import('#controllers/lancamentos_controller')
const ResumoController = () => import('#controllers/resumo_controller')
const SugestoesController = () => import('#controllers/sugestoes_controller')

router.where('id', router.matchers.number())

router.get('/', async () => ({ app: 'SobraAí API', status: 'ok' }))

router.post('/auth/register', [UsersController, 'store'])
router.post('/auth/login', [SessionController, 'store'])

router
  .group(() => {
    router.get('/auth/me', [SessionController, 'show'])

    router.get('/categorias', [CategoriasController, 'index'])
    router.post('/categorias', [CategoriasController, 'store'])
    router.put('/categorias/:id', [CategoriasController, 'update'])
    router.delete('/categorias/:id', [CategoriasController, 'destroy'])

    router.get('/lancamentos', [LancamentosController, 'index'])
    router.get('/lancamentos/:id', [LancamentosController, 'show'])
    router.post('/lancamentos', [LancamentosController, 'store'])
    router.put('/lancamentos/:id', [LancamentosController, 'update'])
    router.delete('/lancamentos/:id', [LancamentosController, 'destroy'])

    router.get('/resumo', [ResumoController, 'show'])
    router.get('/sugestoes', [SugestoesController, 'show'])
  })
  .use(middleware.auth())
