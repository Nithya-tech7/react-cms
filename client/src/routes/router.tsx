import { createBrowserRouter } from 'react-router'
import LoginPage from '@/features/auth/LoginPage'
import ContentFormPage from '@/features/content/ContentFormPage'
import ContentListPage from '@/features/content/ContentListPage'
import MediaLibraryPage from '@/features/media/MediaLibraryPage'
import ProductFormPage from '@/features/products/ProductFormPage'
import ProductsListPage from '@/features/products/ProductsListPage'
import ProductDetailPage from '@/features/shop/ProductDetailPage'
import ShopPage from '@/features/shop/ShopPage'
import AdminLayout from '@/layouts/AdminLayout'
import PublicLayout from '@/layouts/PublicLayout'
import HomePage from '@/pages/HomePage'
import NotFoundPage from '@/pages/NotFoundPage'
import PlaceholderPage from '@/pages/PlaceholderPage'
import ProtectedRoute from '@/routes/ProtectedRoute'
import BlogListPage from '@/features/blog/BlogListPage'
import BlogPostPage from '@/features/blog/BlogPostPage'
import CmsPage from '@/features/cms/CmsPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'shop', element: <ShopPage /> },
      { path: 'shop/:slug', element: <ProductDetailPage /> },
       { index: true, element: <HomePage /> },
      { path: 'shop', element: <ShopPage /> },
      { path: 'shop/:slug', element: <ProductDetailPage /> },
      { path: 'blog', element: <BlogListPage /> },
      { path: 'blog/:slug', element: <BlogPostPage /> },
      // CMS pages: /about-us, /contact and so on. Fixed paths above win over this one.
      { path: ':slug', element: <CmsPage /> },
      { path: '*', element: <NotFoundPage /> },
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
          { path: 'posts', element: <ContentListPage kind="posts" key="posts" /> },
          { path: 'posts/new', element: <ContentFormPage kind="posts" key="posts-new" /> },
          { path: 'posts/:id', element: <ContentFormPage kind="posts" key="posts-edit" /> },
          { path: 'media', element: <MediaLibraryPage /> },
          {
            // Authors can't open these
            element: <ProtectedRoute roles={['ADMIN', 'EDITOR']} />,
            children: [
              { path: 'products', element: <ProductsListPage /> },
              { path: 'products/new', element: <ProductFormPage /> },
              { path: 'products/:id', element: <ProductFormPage /> },
              { path: 'pages', element: <ContentListPage kind="pages" key="pages" /> },
              { path: 'pages/new', element: <ContentFormPage kind="pages" key="pages-new" /> },
              { path: 'pages/:id', element: <ContentFormPage kind="pages" key="pages-edit" /> },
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