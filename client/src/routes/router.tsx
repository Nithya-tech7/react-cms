import { createBrowserRouter } from 'react-router'
import AdminLayout from '@/layouts/AdminLayout'
import PublicLayout from '@/layouts/PublicLayout'
import HomePage from '@/pages/HomePage'
import NotFoundPage from '@/pages/NotFoundPage'
import PlaceholderPage from '@/pages/PlaceholderPage'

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
  { path: '/login', element: <PlaceholderPage title="Login" /> },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <PlaceholderPage title="Dashboard" /> },
      { path: 'products', element: <PlaceholderPage title="Products" /> },
      { path: 'pages', element: <PlaceholderPage title="Pages" /> },
      { path: 'posts', element: <PlaceholderPage title="Posts" /> },
      { path: 'media', element: <PlaceholderPage title="Media" /> },
    ],
  },
])