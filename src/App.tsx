import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ThemeProvider } from "./lib/theme";
import { CollectionPage } from "./pages/CollectionPage";
import { CustomisePage } from "./pages/CustomisePage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PiecesPage } from "./pages/PiecesPage";

const router = createBrowserRouter([
  {
    element: <ThemeProvider><Layout /></ThemeProvider>,
    children: [
      { index: true, element: <HomePage /> },
      { path: "collections/:id", element: <CollectionPage /> },
      { path: "pieces", element: <PiecesPage /> },
      { path: "customise", element: <CustomisePage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

export const App = () => <RouterProvider router={router} />;
