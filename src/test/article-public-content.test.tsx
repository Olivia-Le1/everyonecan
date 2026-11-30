import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import ArticleDetail from "../pages/ArticleDetail";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ single: async () => ({
    data: { id: "published", title: "A published story", description: "Short summary", content: "Full published body from the article record", is_published: true },
  }) }) }) }) },
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: null, isAdmin: false }) }));
vi.mock("@/components/ArticleEngagement", () => ({ ArticleEngagement: () => null }));

describe("public article reading", () => {
  it("renders the complete stored body for a visitor with no session", async () => {
    const { findByText } = render(<MemoryRouter initialEntries={["/article/published"]}><Routes><Route path="/article/:id" element={<ArticleDetail />} /></Routes></MemoryRouter>);
    expect(await findByText("Full published body from the article record")).toBeVisible();
  });
});