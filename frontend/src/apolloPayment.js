import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";

// Gunakan named export agar konsisten dengan apolloRule.js
export const paymentClient = new ApolloClient({
  link: new HttpLink({ 
    uri: "http://localhost:5003/graphql" 
  }),
  cache: new InMemoryCache(),
});