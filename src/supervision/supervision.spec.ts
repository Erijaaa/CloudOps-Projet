import { SupervisionService } from './supervision.module.js';

const server = (status: string) => ({
  id: 1, name: 'web1', status,
  alertRules: [{ id: 7, metric: 'CPU', threshold: 20, severity: 'HIGH' }],
});

function fakeDb(status: string) {
  return {
    server: { findMany: vi.fn().mockResolvedValue([server(status)]) },
    metric: { create: vi.fn() },
    alert: { findFirst: vi.fn().mockResolvedValue(null), create: vi.fn() },
  };
}

describe('SupervisionService', () => {
  afterEach(() => vi.restoreAllMocks());

  it('crée une alerte quand le seuil est dépassé', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const db = fakeDb('ONLINE');
    await new SupervisionService(db as any).simulate();
    expect(db.alert.create).toHaveBeenCalledOnce();
  });

  it('ne crée pas d’alerte sous le seuil', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    const db = fakeDb('ONLINE');
    await new SupervisionService(db as any).simulate();
    expect(db.alert.create).not.toHaveBeenCalled();
  });

  it('marque un serveur arrêté comme indisponible', async () => {
    const db = fakeDb('OFFLINE');
    await new SupervisionService(db as any).simulate();
    expect(db.metric.create.mock.calls[0][0].data.available).toBe(false);
  });
});
