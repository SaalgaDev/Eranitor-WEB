// Contract: souzzdev/Eranitor @ a5eb911. Numeric quotas are display-only.
export interface MateriaConfiguracao {
  materiaId: number | null;
  nome: string;
  dificuldade: number;
  conteudo: number;
  peso: number;
  ordem: number;
}
export interface Sessao {
  sessaoId: number;
  ordem: number;
  materiaId: number | null;
  nomeMateria: string;
  duracaoMinutos: number;
  concluida: boolean;
  concluidaEm: string | null;
}
export interface ResumoExecucao {
  execucaoId: number;
  numero: number;
  status: string;
  iniciadaEm: string;
  encerradaEm: string | null;
  disponibilidadeHoras: number;
  totalSessoes: number;
  sessoesConcluidas: number;
}
export interface ConfigArquivada {
  schema: number;
  versaoConfig: number;
  disponibilidadeHoras: number;
  materias: MateriaConfiguracao[];
}
export interface CicloAtual {
  cicloId: number;
  ativo: boolean;
  disponibilidadeHoras: number;
  versaoConfig: number;
  criadoEm: string;
  epocaInicioEm: string;
  materias: MateriaConfiguracao[];
  execucaoAtual: ExecucaoAtual;
}
export interface ExecucaoAtual {
  execucaoId: number;
  numero: number;
  status: string;
  iniciadaEm: string;
  disponibilidadeHoras: number;
  versaoConfig: number;
  epocaInicioEm: string;
  totalSessoes: number;
  sessoesConcluidas: number;
  materias: MateriaExecucao[];
  sessoes: Sessao[];
}
export interface ConclusaoSessao {
  sessao: Sessao;
  execucao: ResumoExecucao;
  proximaExecucao: ResumoExecucao | null;
}
export interface MateriaExecucao {
  materiaId: number | null;
  nome: string;
  dificuldade: number;
  conteudo: number;
  peso: number;
  ordem: number;
  metaSessoes: number;
  sessoesPlanejadas: number;
  sessoesConcluidas: number;
}
export interface DetalheExecucao {
  execucaoId: number;
  cicloId: number;
  numero: number;
  status: string;
  iniciadaEm: string;
  encerradaEm: string | null;
  disponibilidadeHoras: number;
  versaoConfig: number;
  epocaInicioEm: string;
  materias: MateriaExecucao[];
  sessoes: Sessao[];
}
export interface ResumoCiclo {
  cicloId: number;
  disponibilidadeHoras: number;
  ativo: boolean;
  criadoEm: string;
  arquivadoEm: string | null;
  configArquivada: ConfigArquivada | null;
  totalExecucoes: number;
  ultimaExecucaoEm: string | null;
  ultimaExecucaoNumero: number | null;
}
export interface Pagina<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
export interface MateriaItem { materiaId: number; dificuldade: number; conteudo: number }
export interface Configuracao { disponibilidadeHoras: number; materias: MateriaItem[] }
export interface MateriaRegistrada { idMateria: number; nome: string; ativa: boolean }
