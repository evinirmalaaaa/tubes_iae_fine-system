import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";

const fineClient = new ApolloClient({
  link: new HttpLink({
    uri: import.meta.env.VITE_FINE_GRAPHQL_URL || "http://localhost:5001/graphql",
  }),
  cache: new InMemoryCache(),
});

export default fineClient;
