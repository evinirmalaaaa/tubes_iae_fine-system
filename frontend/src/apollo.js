import { ApolloClient, InMemoryCache, HttpLink, ApolloLink } from '@apollo/client';

// Helper untuk memilih port backend berdasarkan konteks
const createLink = (port) => new HttpLink({ uri: `http://localhost:${port}/graphql` });

const client = new ApolloClient({
  cache: new InMemoryCache(),
  // Default link ke Fine Service (Port 5001)
  link: createLink(5001) 
});

export default client;