
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Can } from './Can';
import { ALL_ROLES, Roles, WRITE_ROLES } from '../../utils/enums';

const mockUseAuth = vi.fn();

vi.mock('react-oidc-context', () => ({
  useAuth: () => mockUseAuth(),
}));

function fakeToken(roles: string[]): string {
  const payload = btoa(
    JSON.stringify({ realm_access: { roles } })
  );

  return `header.${payload}.sig`;
}

function setRoles(roles: string[] | null) {
  mockUseAuth.mockReturnValue({
    user: roles ? { access_token: fakeToken(roles) } : null,
  });
}

describe('<Can>', () => {
  beforeEach(() => mockUseAuth.mockReset());

  it('renderiza os filhos quando o professor tem permissão de escrita', () => {
    setRoles([Roles.ADMIN]);

    render(
      <Can roles={WRITE_ROLES}>
        <button>Novo</button>
      </Can>,
    );

    expect(screen.queryByText('Novo')).not.toBeNull();
  });

  it('esconde os filhos quando o aluno não tem permissão de escrita', () => {
    setRoles([Roles.USERS]);

    render(
      <Can roles={WRITE_ROLES}>
        <button>Novo</button>
      </Can>,
    );

    expect(screen.queryByText('Novo')).toBeNull();
  });

  it('esconde delete para aluno mas mostra para professor', () => {
    setRoles([Roles.USERS]);

    const { rerender } = render(
      <Can roles={[Roles.ADMIN]}>
        <button>Excluir</button>
      </Can>,
    );

    expect(screen.queryByText('Excluir')).toBeNull();

    setRoles([Roles.ADMIN]);

    rerender(
      <Can roles={[Roles.ADMIN]}>
        <button>Excluir</button>
      </Can>,
    );

    expect(screen.queryByText('Excluir')).not.toBeNull();
  });

  it('mode="disable" desabilita em vez de esconder', () => {
    setRoles([Roles.USERS]);

    render(
      <Can roles={WRITE_ROLES} mode="disable">
        <button>Novo</button>
      </Can>,
    );

    expect(
      screen.getByText('Novo').hasAttribute('disabled')
    ).toBe(true);
  });

  it('renderiza o fallback quando sem permissão', () => {
    setRoles([Roles.USERS]);

    render(
      <Can roles={[Roles.ADMIN]} fallback={<span>sem acesso</span>}>
        <button>Config</button>
      </Can>,
    );

    expect(screen.queryByText('sem acesso')).not.toBeNull();
    expect(screen.queryByText('Config')).toBeNull();
  });

  it('usuário sem role reconhecida não vê nada protegido', () => {
    setRoles(['offline_access']);

    render(
      <Can roles={ALL_ROLES}>
        <button>Ver</button>
      </Can>,
    );

    expect(screen.queryByText('Ver')).toBeNull();
  });

  it('não concede escrita ao antigo perfil editor', () => {
    setRoles(['sys_sistema-editor']);

    render(
      <Can roles={WRITE_ROLES}>
        <button>Novo</button>
      </Can>,
    );

    expect(screen.queryByText('Novo')).toBeNull();
  });

  it('usuário não autenticado não vê conteúdo protegido', () => {
    setRoles(null);

    render(
      <Can roles={ALL_ROLES}>
        <button>Ver</button>
      </Can>,
    );

    expect(screen.queryByText('Ver')).toBeNull();
  });

  it('permite que o aluno visualize conteúdo de leitura', () => {
    setRoles([Roles.USERS]);

    render(
      <Can roles={ALL_ROLES}>
        <button>Ver</button>
      </Can>,
    );

    expect(screen.queryByText('Ver')).not.toBeNull();
  });
});
