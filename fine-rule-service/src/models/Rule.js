import { ApolloProvider } from "@apollo/client";
import { ruleClient } from "../apolloRule";
import RulesPage from "./RulesPage";

export default function Rules() {
  return (
    <ApolloProvider client={ruleClient}>
      <RulesPage />
    </ApolloProvider>
  );
}
