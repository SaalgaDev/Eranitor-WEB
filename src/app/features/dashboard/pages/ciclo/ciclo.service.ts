import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { API_BASE } from '../../../../core/api/api.config';
import { AuthService } from '../../../../core/auth/auth.service';
import { CicloAtual, Configuracao, ConclusaoSessao, ResumoCiclo, ResumoExecucao, DetalheExecucao, Pagina, MateriaRegistrada } from './ciclo.models';
@Injectable({ providedIn: 'root' })
export class CicloService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly base = `${API_BASE}/ciclos`;
  atual() { return this.http.get<CicloAtual | null>(`${this.base}/atual`); }
  criar(body: Configuracao) { return this.http.post<CicloAtual>(this.base, this.payload(body)); }
  substituir(body: Configuracao) { return this.http.put<CicloAtual>(`${this.base}/atual`, this.payload(body)); }
  arquivar(descartarPendentes = false) { return this.http.delete<void>(`${this.base}/atual`, { params: { descartarPendentes } }); }
  concluir(id: number) { return this.http.post<ConclusaoSessao>(`${this.base}/sessoes/${id}/concluir`, null); }
  historico(page = 0, size = 10) { return this.http.get<Pagina<ResumoCiclo>>(`${this.base}/historico`, { params: { page, size } }); }
  execucoes(id: number, page = 0, size = 10) { return this.http.get<Pagina<ResumoExecucao>>(`${this.base}/historico/${id}/execucoes`, { params: { page, size } }); }
  detalhe(id: number) { return this.http.get<DetalheExecucao>(`${this.base}/historico/execucoes/${id}`); }
  materias() { return this.http.get<MateriaRegistrada[]>(`${API_BASE}/materias/usuario/${this.auth.getCurrentUser()!.id}`); }
  private payload(c: Configuracao): Configuracao {
    return { disponibilidadeHoras: c.disponibilidadeHoras, materias: c.materias.map(m => ({ materiaId: m.materiaId, dificuldade: m.dificuldade, conteudo: m.conteudo })) };
  }
}
export function erroCiclo(error: unknown): string {
  const e = error instanceof HttpErrorResponse ? error.error : null;
  const messages: Record<string, string> = {
    CICLO_JA_ATIVO: 'Já existe um ciclo ativo. Atualize os dados antes de continuar.',
    CICLO_NAO_ENCONTRADO: 'O ciclo foi arquivado ou não está mais disponível.',
    MATERIA_NAO_ENCONTRADA: `A matéria ${e?.details?.materiaId ?? ''} está indisponível. Revise a configuração.`,
    MATERIA_REPETIDA: `A matéria ${e?.details?.materiaId ?? ''} aparece mais de uma vez.`,
    EXECUCAO_EM_ANDAMENTO: `Ainda há ${e?.details?.sessoesPendentes ?? ''} sessões pendentes. Confirme o descarte para arquivar.`,
    EXECUCAO_ENCERRADA: 'Esta execução foi encerrada. Atualize o ciclo.',
    CICLO_ARQUIVADO: 'Este ciclo está arquivado.',
    SESSAO_NAO_ENCONTRADA: 'Sessão indisponível. Atualize o ciclo.',
    EXECUCAO_NAO_ENCONTRADA: 'Execução indisponível.',
    PAGINA_INVALIDA: 'Página inválida. Volte à primeira página.',
    CONFLITO_CONCORRENCIA: 'Outra alteração ocorreu. Atualize e tente novamente.',
    SERVICO_INDISPONIVEL: 'Serviço indisponível. Aguarde e tente novamente.',
    ERRO_INTERNO: 'Não foi possível concluir a operação. Atualize para conferir o estado salvo.',
    VALIDACAO: 'Revise os campos: horas de 1 a 40, até 40 matérias e níveis de 1 a 5.'
  };
  if (error instanceof HttpErrorResponse && error.status === 401) return 'Sua sessão expirou. Entre novamente.';
  return messages[e?.code] ?? 'Não foi possível carregar ou salvar os dados. Tente novamente.';
}
