import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSAO, lerToken } from "@/lib/sessao";

// checagem otimista só pelo cookie; a validação de verdade fica no usuarioAtual()
export async function proxy(request: NextRequest) {
  const sessao = await lerToken(request.cookies.get(COOKIE_SESSAO)?.value);
  const { pathname } = request.nextUrl;

  if (pathname === "/login" || pathname === "/cadastro") {
    return sessao ? NextResponse.redirect(new URL("/", request.url)) : NextResponse.next();
  }
  if (!sessao) return NextResponse.redirect(new URL("/login", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|sair|favicon.ico|manifest.webmanifest|icon|apple-icon|.*\\.(?:png|svg|ico|webp)$).*)",
  ],
};
