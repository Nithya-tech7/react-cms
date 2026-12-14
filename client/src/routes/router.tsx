import { createBrowserRouter } from 'react-router'
import LoginPage from '@/features/auth/LoginPage'
import AdminLayout from '@/layouts/AdminLayout'
import PublicLayout from '@/layouts/PublicLayout'
import HomePage from '@/pages/HomePage'
import NotFoundPage from '@/pages/NotFoundPage'
import PlaceholderPage from '@/pages/PlaceholderPage'
import ProtectedRoute from '@/routes/ProtectedRoute'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'shop', element: <PlaceholderPage title="Shop" /> },
      { path: 'blog', element: <PlaceholderPage title="Blog" /> },
      { path: 'about', element: <PlaceholderPage title="About" /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  { path: '/login', element: <LoginPage /> },
  {
    // Everything under /admin needs a logged-in user
    path: '/admin',
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <PlaceholderPage title="Dashboard" /> },
          { path: 'posts', element: <PlaceholderPage title="Posts" /> },
          { path: 'media', element: <PlaceholderPage title="Media" /> },
          {
            // Authors can't open these
            element: <ProtectedRoute roles={['ADMIN', 'EDITOR']} />,
            children: [
              { path: 'products', element: <PlaceholderPage title="Products" /> },
              { path: 'pages', element: <PlaceholderPage title="Pages" /> },
            ],
          },
          {
            element: <ProtectedRoute roles={['ADMIN']} />,
            children: [{ path: 'users', element: <PlaceholderPage title="Users" /> }],
          },
        ],
      },
    ],
  },
])