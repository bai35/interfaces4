import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { escrituraGuard } from './guards/escritura.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // ---------- Rutas públicas (login + registro en la misma página) ----------
  {
    path: 'login',
    loadComponent: () =>
      import('./components/auth-page/auth-page.component').then((m) => m.AuthPageComponent),
  },
  { path: 'registro', redirectTo: 'login' },

  /**
   * ---------- Rutas protegidas (anidadas) ----------
   * Todo lo que requiere sesión iniciada cuelga de este nodo padre
   * (path: '' + canActivate: [authGuard]). Angular evalúa el guard del
   * padre en cada navegación hacia cualquiera de sus hijos, así que
   * basta con declararlo una sola vez en vez de repetirlo en cada ruta.
   *
   * Dentro, cada módulo (estudiantes, docentes, cursos, matrículas,
   * usuarios) es a su vez un padre con sus propias rutas hijas
   * (lista / nuevo / editar/:id) — rutas anidadas reales con
   * "children", no solo rutas "hermanas" que comparten un prefijo.
   */
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: 'inicio',
        loadComponent: () =>
          import('./components/home/home.component').then((m) => m.HomeComponent),
      },

      {
        path: 'estudiantes',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./components/estudiantes/estudiantes-lista.component').then(
                (m) => m.EstudiantesListaComponent
              ),
          },
          {
            path: 'nuevo',
            canActivate: [escrituraGuard],
            loadComponent: () =>
              import('./components/estudiantes/estudiante-form.component').then(
                (m) => m.EstudianteFormComponent
              ),
          },
          {
            path: 'editar/:id',
            canActivate: [escrituraGuard],
            loadComponent: () =>
              import('./components/estudiantes/estudiante-form.component').then(
                (m) => m.EstudianteFormComponent
              ),
          },
        ],
      },

      {
        path: 'docentes',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./components/docentes/docentes-lista.component').then(
                (m) => m.DocentesListaComponent
              ),
          },
          {
            path: 'nuevo',
            canActivate: [escrituraGuard],
            loadComponent: () =>
              import('./components/docentes/docente-form.component').then(
                (m) => m.DocenteFormComponent
              ),
          },
          {
            path: 'editar/:id',
            canActivate: [escrituraGuard],
            loadComponent: () =>
              import('./components/docentes/docente-form.component').then(
                (m) => m.DocenteFormComponent
              ),
          },
        ],
      },

      {
        path: 'cursos',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./components/cursos/cursos-lista.component').then(
                (m) => m.CursosListaComponent
              ),
          },
          {
            path: 'nuevo',
            canActivate: [escrituraGuard],
            loadComponent: () =>
              import('./components/cursos/curso-form.component').then(
                (m) => m.CursoFormComponent
              ),
          },
          {
            path: 'editar/:id',
            canActivate: [escrituraGuard],
            loadComponent: () =>
              import('./components/cursos/curso-form.component').then(
                (m) => m.CursoFormComponent
              ),
          },
        ],
      },

      {
        path: 'matriculas',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./components/matriculas/matriculas-lista.component').then(
                (m) => m.MatriculasListaComponent
              ),
          },
          {
            path: 'nueva',
            canActivate: [escrituraGuard],
            loadComponent: () =>
              import('./components/matriculas/matricula-form.component').then(
                (m) => m.MatriculaFormComponent
              ),
          },
        ],
      },

      // ---- Administración de usuarios: solo accesible para rol 'admin' ----
      {
        path: 'usuarios',
        canActivate: [adminGuard],
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./components/usuarios/usuarios-lista.component').then(
                (m) => m.UsuariosListaComponent
              ),
          },
          {
            path: 'editar/:id',
            loadComponent: () =>
              import('./components/usuarios/usuario-form.component').then(
                (m) => m.UsuarioFormComponent
              ),
          },
        ],
      },

      {
        path: 'historial',
        loadComponent: () =>
          import('./components/historial/historial.component').then(
            (m) => m.HistorialComponent
          ),
      },
    ],
  },

  // El comodín SIEMPRE va al final, o "engulle" cualquier ruta definida después de él.
  { path: '**', redirectTo: 'login' },
];
