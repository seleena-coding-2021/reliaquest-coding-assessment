import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PokemonListPage } from './screens/PokemonListPage';
// Added import for the new PokemonDetailDialog component
import { PokemonDetailDialog } from './screens/PokemonDetailDialog';
import { LayoutWrapper } from './LayoutWrapper';
import { ApolloProvider } from '@apollo/client/react';
import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';
import { HomePage } from './screens/HomePage';

const client = new ApolloClient({
  link: new HttpLink({
    uri: 'https://graphql.pokeapi.co/v1beta2',
  }),
  cache: new InMemoryCache(),
});

const App = () => (
  <ApolloProvider client={client}>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LayoutWrapper />}>
          <Route path="/" element={<HomePage />} />
          {/* Made /list a parent route with pokemon/:id nested inside it.
              This keeps PokemonListPage mounted in the background while the
              detail dialog is open, and enables deep linking - navigating
              directly to /list/pokemon/25 will show the list with the dialog
              open on top of it. PokemonListPage renders <Outlet /> which is
              where PokemonDetailDialog renders. */}
          <Route path="/list" element={<PokemonListPage />}>
            <Route path="pokemon/:id" element={<PokemonDetailDialog />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  </ApolloProvider>
);

export default App;
