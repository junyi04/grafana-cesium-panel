import { expect, test } from '@grafana/plugin-e2e';
import { testIds } from '../src/testIds';

const DEMO = 'cesium-demo.json';

test('shows "No data" when the query returns nothing', async ({ gotoPanelEditPage, readProvisionedDashboard }) => {
  const dashboard = await readProvisionedDashboard({ fileName: 'dashboard.json' });
  const panelEditPage = await gotoPanelEditPage({ dashboard, id: '2' });

  await expect(panelEditPage.panel.locator).toContainText('No data');
});

test('explains which fields are required when positions are missing', async ({
  gotoPanelEditPage,
  readProvisionedDashboard,
}) => {
  const dashboard = await readProvisionedDashboard({ fileName: 'dashboard.json' });
  const panelEditPage = await gotoPanelEditPage({ dashboard, id: '1' });

  await expect(panelEditPage.panel.locator).toContainText('At least two valid positions are required');
});

test('renders the globe and the legend in satellite mode', async ({ gotoPanelEditPage, readProvisionedDashboard }) => {
  const dashboard = await readProvisionedDashboard({ fileName: DEMO });
  const { panel } = await gotoPanelEditPage({ dashboard, id: '1' });

  await expect(panel.locator.getByTestId(testIds.viewer).locator('canvas').first()).toBeVisible();
  await expect(panel.locator.getByTestId(testIds.legend)).toContainText('ROLL');
});

test('renders the globe without a legend in aircraft mode', async ({ gotoPanelEditPage, readProvisionedDashboard }) => {
  const dashboard = await readProvisionedDashboard({ fileName: DEMO });
  const { panel } = await gotoPanelEditPage({ dashboard, id: '2' });

  await expect(panel.locator.getByTestId(testIds.viewer).locator('canvas').first()).toBeVisible();
  await expect(panel.locator.getByTestId(testIds.legend)).toBeHidden();
});

test('hides the legend when satellite mode is turned off', async ({ gotoPanelEditPage, readProvisionedDashboard }) => {
  const dashboard = await readProvisionedDashboard({ fileName: DEMO });
  const panelEditPage = await gotoPanelEditPage({ dashboard, id: '1' });
  const legend = panelEditPage.panel.locator.getByTestId(testIds.legend);

  await expect(legend).toBeVisible();
  await panelEditPage.getCustomOptions('Cesium Satellite Viewer').getSwitch('Satellite mode').uncheck();
  await expect(legend).toBeHidden();
});
