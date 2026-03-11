import { Users, Bell, Shield, Wallet, Paintbrush, Link2 } from "lucide-react";
import React from "react";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-10">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Configurações</h1>
        <p className="mt-2 text-sm text-slate-500">
          Gerencie suas preferências de conta, notificações e integrações.
        </p>
      </header>

      <div className="grid gap-8 md:grid-cols-[200px_1fr]">
        <nav className="flex flex-col gap-1">
          <button className="flex items-center gap-3 rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-900">
            <Users className="h-4 w-4" />
            Minha Conta
          </button>
          <button className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900">
            <Bell className="h-4 w-4" />
            Notificações
          </button>
          <button className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900">
            <Shield className="h-4 w-4" />
            Segurança
          </button>
          <button className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900">
            <Wallet className="h-4 w-4" />
            Faturamento
          </button>
          <button className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900">
            <Paintbrush className="h-4 w-4" />
            Aparência
          </button>
          <button className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900">
            <Link2 className="h-4 w-4" />
            Integrações
          </button>
        </nav>

        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Perfil</h2>
            <p className="mt-1 text-sm text-slate-500">
              Atualize as informações do seu perfil público.
            </p>

            <form className="mt-6 space-y-4">
              <div className="grid gap-2">
                <label htmlFor="name" className="text-sm font-medium text-slate-700">
                  Nome
                </label>
                <input
                  id="name"
                  type="text"
                  defaultValue="Lucas Costa"
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="grid gap-2">
                <label htmlFor="email" className="text-sm font-medium text-slate-700">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  defaultValue="lucas@flup.com.br"
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="grid gap-2">
                <label htmlFor="bio" className="text-sm font-medium text-slate-700">
                  Bio
                </label>
                <textarea
                  id="bio"
                  rows={4}
                  defaultValue="Growth Hacker e entusiasta de dados."
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Salvar alterações
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-xl border border-red-100 bg-red-50/50 p-6">
            <h2 className="text-lg font-semibold text-red-900">Zona de Perigo</h2>
            <p className="mt-1 text-sm text-red-700">
              Ações irreversíveis para a sua conta.
            </p>

            <div className="mt-6 flex items-center justify-between rounded-md border border-red-200 bg-white p-4">
              <div>
                <h3 className="text-sm font-medium text-slate-900">Excluir conta</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Excluir permanentemente sua conta e todos os dados associados.
                </p>
              </div>
              <button
                type="button"
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Excluir
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
