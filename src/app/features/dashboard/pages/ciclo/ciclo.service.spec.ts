import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors, HttpErrorResponse } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { CicloService, erroCiclo } from './ciclo.service';
import { authInterceptor } from '../../../../core/api/auth.interceptor';
import { AuthService } from '../../../../core/auth/auth.service';
describe('CicloService contract', () => {
  let api: CicloService; let http: HttpTestingController;
  beforeEach(() => { TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), { provide: AuthService, useValue: { getToken: () => 'synthetic-jwt', getCurrentUser: () => ({ id: 7 }) } }] }); api = TestBed.inject(CicloService); http = TestBed.inject(HttpTestingController); });
  afterEach(() => http.verify());
  it('accepts an empty 204 active-cycle response', () => { api.atual().subscribe(v => expect(v).toBeNull()); const r = http.expectOne('/api/ciclos/atual'); expect(r.request.headers.get('Authorization')).toBe('Bearer synthetic-jwt'); r.flush(null, { status: 204, statusText: 'No Content' }); });
  for (const method of ['POST', 'PUT']) it(`${method} sends only contract fields`, () => {
    const body = { disponibilidadeHoras: 3, usuarioId: 99, materias: [{ materiaId: 4, dificuldade: 2, conteudo: 5, peso: 10, ordem: 0 }] };
    (method === 'POST' ? api.criar(body) : api.substituir(body)).subscribe();
    const r = http.expectOne(method === 'POST' ? '/api/ciclos' : '/api/ciclos/atual'); expect(r.request.method).toBe(method); expect(r.request.body).toEqual({ disponibilidadeHoras: 3, materias: [{ materiaId: 4, dificuldade: 2, conteudo: 5 }] }); r.flush({});
  });
  it('archives with explicit confirmation and handles 204', () => { api.arquivar(true).subscribe(); const r = http.expectOne('/api/ciclos/atual?descartarPendentes=true'); expect(r.request.method).toBe('DELETE'); r.flush(null, { status: 204, statusText: 'No Content' }); });
  it('completes structurally without mandatory key or owner', () => { api.concluir(8).subscribe(); const r = http.expectOne('/api/ciclos/sessoes/8/concluir'); expect(r.request.method).toBe('POST'); expect(r.request.body).toBeNull(); expect(r.request.headers.has('Idempotency-Key')).toBeFalse(); r.flush({ proximaExecucao: null }); });
  it('paginates cycle history explicitly', () => { api.historico(2, 10).subscribe(); const r = http.expectOne('/api/ciclos/historico?page=2&size=10'); expect(r.request.method).toBe('GET'); r.flush({}); });
  it('paginates executions with scoped resource identifier', () => { api.execucoes(3, 1, 10).subscribe(); const r = http.expectOne('/api/ciclos/historico/3/execucoes?page=1&size=10'); expect(r.request.method).toBe('GET'); r.flush({}); });
  it('preserves decimal quotas and nullable historical references', () => { api.detalhe(4).subscribe(v => { expect(v.materias[0].materiaId).toBeNull(); expect(v.materias[0].metaSessoes).toBe(1.333333); }); http.expectOne('/api/ciclos/historico/execucoes/4').flush({ materias: [{ materiaId: null, metaSessoes: 1.333333 }] }); });
  it('loads existing subjects using existing authenticated account', () => { api.materias().subscribe(); const r = http.expectOne('/api/materias/usuario/7'); expect(r.request.method).toBe('GET'); r.flush([]); });
  it('uses domain codes and details rather than backend message text', () => { expect(erroCiclo(new HttpErrorResponse({ status: 400, error: { code: 'MATERIA_REPETIDA', details: { materiaId: 12 } } }))).toContain('12'); expect(erroCiclo(new HttpErrorResponse({ status: 409, error: { code: 'EXECUCAO_EM_ANDAMENTO', details: { sessoesPendentes: 9 } } }))).toContain('9'); });
});
