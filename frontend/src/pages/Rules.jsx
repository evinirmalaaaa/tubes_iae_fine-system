import React from "react";
import { ApolloProvider } from "@apollo/client";
import { ruleClient } from "../apolloRule";
import RulesPage from "./RulesPage";

export default function RuleManagement() {
  return (
    <ApolloProvider client={ruleClient}>
      <RulesPage />
    </ApolloProvider>
  );
}
