import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import ArticleDetail from "../pages/ArticleDetail";

const mockUseAuth = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ single: async () => ({
    data: { id: "published", title: "A published story", description: "Short summary", content: "Full published body from the article record", is_published: true },
  }) }) }) }) },
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => mockUseAuth() }));
vi.mock("@/components/ArticleEngagement", () => ({ ArticleEngagement: () => null }));

describe("article login gate", () => {
  it("hides the article body and prompts sign-up when signed out", async () => {
    mockUseAuth.mockReturnValue({ user: null, isAdmin: false });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(<MemoryRouter initialEntries={["/article/published"]}><Routes><Route path="/article/:id" element={<ArticleDetail />} /></Routes></MemoryRouter>);
    });
    expect(container.textContent).toContain("Sign up to read the full article ✨");
    expect(container.textContent).not.toContain("Full published body from the article record");
    await act(async () => root.unmount());
    container.remove();
  });

  it("renders the complete article body when signed in", async () => {
    mockUseAuth.mockReturnValue({ user: { id: "reader-1" }, isAdmin: false });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(<MemoryRouter initialEntries={["/article/published"]}><Routes><Route path="/article/:id" element={<ArticleDetail />} /></Routes></MemoryRouter>);
    });
    expect(container.textContent).toContain("Full published body from the article record");
    await act(async () => root.unmount());
    container.remove();
  });
});