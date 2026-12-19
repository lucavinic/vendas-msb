export type EstadoForm = { erro?: string; ok?: boolean; mensagem?: string } | undefined;

export function texto(form: FormData, campo: string) {
  const valor = form.get(campo);
  return typeof valor === "string" ? valor.trim() : "";
}

export function loginValido(login: string) {
  return /^[a-z0-9._@-]{3,60}$/.test(login);
}

export function uuidValido(id: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}
