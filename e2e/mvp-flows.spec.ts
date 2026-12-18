import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

const demoPassword = process.env.DEMO_LOGIN_PASSWORD;

async function login(
  page: Page,
  identifier = "socio-a@example.test",
  password = demoPassword,
): Promise<void> {
  if (!password) throw new Error("La contraseña de prueba no está configurada.");
  await page.goto("/");
  await page.getByLabel("Correo electrónico").fill(identifier);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/casos$/);
}

async function submitLogin(
  page: Page,
  identifier: string,
  password: string,
): Promise<void> {
  await page.goto("/");
  await page.getByLabel("Correo electrónico").fill(identifier);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Ingresar" }).click();
}

test.beforeEach(async ({ page }, testInfo) => {
  if (
    testInfo.title.startsWith("AUTH-") ||
    testInfo.title.startsWith("MVP-01") ||
    testInfo.title.startsWith("TENANT-")
  )
    return;
  await login(page);
});

test("MVP-01 valida acceso de demostración y navega", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Correo electrónico").fill("correo-invalido");
  await page.getByLabel("Contraseña").fill("");
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page.locator(".error-summary")).toContainText(
    "correo electrónico válido",
  );
  if (!demoPassword) throw new Error("DEMO_LOGIN_PASSWORD no está configurada.");
  await page.getByLabel("Correo electrónico").fill("socio-a@example.test");
  await page.getByLabel("Contraseña").fill(demoPassword);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page).toHaveURL(/\/casos$/);
});

test("AUTH-00 no publica registros heredados antes de autenticar", async ({
  page,
}) => {
  const scriptBodies: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script")
      scriptBodies.push(response.text());
  });

  await page.goto("/");
  await page.waitForLoadState("networkidle");

  const publicJavascript = (await Promise.all(scriptBodies)).join("\n");
  for (const forbiddenValue of [
    "Demanda ordinaria de cumplimiento de contrato",
    "cliente01@ejemplo.cl",
    "C-4821-2026",
    "Abogado A cambió la etapa",
  ]) {
    expect(publicJavascript).not.toContain(forbiddenValue);
  }

  await page.goto("/casos");
  await expect(page).toHaveURL(/\/$/);
});

test("AUTH-01 protege rutas y elimina la sesión al cerrar", async ({ page }) => {
  await page.goto("/casos");
  await expect(page).toHaveURL(/\/$/);
  await login(page);
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/clientes");
  await expect(page).toHaveURL(/\/$/);
});

test("AUTH-03 cambia perfiles ficticios sin exponer credenciales", async ({ page }) => {
  await login(page);
  const switcher = page.locator(".demo-profile-switcher");
  await expect(switcher).toContainText("Estudio Ficticio A");
  await expect(switcher.locator('optgroup[label="Socio"]')).toHaveCount(1);
  await expect(switcher.locator('optgroup[label="Abogado"]')).toHaveCount(1);
  await expect(switcher.locator('optgroup[label="Asistente"]')).toHaveCount(1);
  await expect(switcher.locator('optgroup[label="Procurador"]')).toHaveCount(1);
  await switcher.getByLabel("Perfil").selectOption({ label: "Abogado Ficticio A" });
  await switcher.getByRole("button", { name: "Cambiar" }).click();
  await expect(page.locator(".user strong")).toHaveText("Abogado Ficticio A · Abogado");
  await expect(page.getByLabel("Perfil")).toHaveValue("10000000-0000-4000-8000-000000000202");
  await page.goto("/reportes");
  await expect(page.getByLabel("Perfil")).toHaveValue("10000000-0000-4000-8000-000000000202");
  await expect(page.getByRole("button", { name: "Exportar CSV" })).toBeVisible();
  await page.locator(".demo-profile-switcher").getByLabel("Perfil").selectOption({ label: "Socio Ficticio A" });
  await page.locator(".demo-profile-switcher").getByRole("button", { name: "Cambiar" }).click();
  await expect(page.locator(".user strong")).toHaveText("Socio Ficticio A · Socio");
  await expect(page.getByLabel("Perfil")).toHaveValue("10000000-0000-4000-8000-000000000201");
  await expect(page.getByRole("button", { name: "Exportar CSV" })).toBeVisible();
});

test("AUTH-04 aísla los casos entre dos abogados ficticios", async ({ page }) => {
  await login(page, "abogado-a@example.test");
  await expect(page.getByText("CASO-FICTICIO-001", { exact: true })).toBeVisible();
  await expect(page.getByText("CASO-FICTICIO-002", { exact: true })).toHaveCount(0);
  await page.goto("/casos/CASO-FICTICIO-002");
  await expect(page.getByText("Caso no disponible")).toBeVisible();
  await page.goto("/clientes");
  await expect(page.getByText("Cliente Ficticio 01", { exact: true })).toBeVisible();
  await expect(page.getByText("Cliente Ficticio 03", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "+ Nuevo cliente" })).toHaveCount(0);
  const blockedClient = await page.goto("/clientes/nuevo?cliente=10000000-0000-4000-8000-000000000302");
  expect(blockedClient?.status()).toBe(404);
  await page.goto("/casos");
  await page.locator(".demo-profile-switcher").getByLabel("Perfil").selectOption({ label: "Abogado Ficticio B" });
  await page.locator(".demo-profile-switcher").getByRole("button", { name: "Cambiar" }).click();
  await expect(page.locator(".user strong").filter({ hasText: "Abogado Ficticio B · Abogado" })).toBeVisible();
  await expect(page.getByText("CASO-FICTICIO-002", { exact: true })).toBeVisible();
  await expect(page.getByText("CASO-FICTICIO-001", { exact: true })).toHaveCount(0);
});

test("AUTH-05 crea credenciales individuales y permite al Socio reiniciarlas", async ({ page }) => {
  test.setTimeout(90_000);
  await login(page);
  await page.getByRole("link", { name: "Usuarios" }).click();
  await expect(page.getByRole("heading", { name: "Usuarios internos" })).toBeVisible();
  const identifier = `abogado-e2e-${Date.now()}@example.test`;
  const firstPersonalPassword = `Personal-${Date.now()}-Aa7!`;
  const secondPersonalPassword = `Renovada-${Date.now()}-Bb8!`;
  await page.getByLabel("Nombre").fill("Abogado E2E Ficticio");
  await page.getByLabel("Identificador de acceso").fill(identifier);
  await page.locator('.user-create-form select[name="roleId"]').selectOption({ label: "Abogado" });
  await page.getByRole("button", { name: "Crear usuario" }).click();
  await expect(page.getByText("Usuario interno creado correctamente.")).toBeVisible();
  const createdCredential = page.locator(".user-create-card .temporary-credential");
  await expect(createdCredential).toContainText(identifier);
  const firstTemporaryPassword = (await createdCredential.locator("code").nth(1).textContent()) ?? "";
  expect(firstTemporaryPassword.length).toBeGreaterThanOrEqual(12);

  let row = page.getByRole("row").filter({ hasText: identifier });
  await expect(row).toContainText("Activo");
  await expect(row).toContainText("Cambio pendiente");
  const partnerRow = page.getByRole("row").filter({ hasText: "socio-a@example.test" });
  await expect(partnerRow.getByRole("button", { name: "Reiniciar contraseña" })).toHaveCount(0);

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await submitLogin(page, identifier, firstTemporaryPassword);
  await expect(page).toHaveURL(/\/cambiar-contrasena$/);
  await page.goto("/casos");
  await expect(page).toHaveURL(/\/cambiar-contrasena$/);
  await page.getByLabel("Nueva contraseña", { exact: true }).fill(firstPersonalPassword);
  await page.getByLabel("Confirmar nueva contraseña", { exact: true }).fill(firstPersonalPassword);
  await page.getByRole("button", { name: "Guardar nueva contraseña" }).click();
  await expect(page).toHaveURL(/\/casos$/);

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await submitLogin(page, identifier, firstTemporaryPassword);
  await expect(page.locator(".error-summary")).toContainText("credenciales no son válidas");
  await login(page, identifier, firstPersonalPassword);

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page);
  await page.goto("/usuarios");
  row = page.getByRole("row").filter({ hasText: identifier });
  await row.getByRole("button", { name: "Reiniciar contraseña" }).click();
  const resetCredential = row.locator(".temporary-credential");
  await expect(resetCredential).toContainText(identifier);
  const resetTemporaryPassword = (await resetCredential.locator("code").nth(1).textContent()) ?? "";
  expect(resetTemporaryPassword.length).toBeGreaterThanOrEqual(12);
  expect(resetTemporaryPassword).not.toBe(firstTemporaryPassword);

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await submitLogin(page, identifier, firstPersonalPassword);
  await expect(page.locator(".error-summary")).toContainText("credenciales no son válidas");
  await submitLogin(page, identifier, resetTemporaryPassword);
  await expect(page).toHaveURL(/\/cambiar-contrasena$/);
  await page.getByLabel("Nueva contraseña", { exact: true }).fill(secondPersonalPassword);
  await page.getByLabel("Confirmar nueva contraseña", { exact: true }).fill(secondPersonalPassword);
  await page.getByRole("button", { name: "Guardar nueva contraseña" }).click();
  await expect(page).toHaveURL(/\/casos$/);

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page);
  await page.goto("/usuarios");
  row = page.getByRole("row").filter({ hasText: identifier });
  await row.getByRole("button", { name: "Desactivar" }).click();
  await expect(row).toContainText("Inactivo");
});

test("TENANT-01 aísla clientes, casos, usuarios y reportes del segundo estudio", async ({ page }) => {
  await login(page, "socio-b@example.test");
  await expect(page.locator(".user strong")).toHaveText("Socio Ficticio B · Socio");
  const studyBSwitcher = page.locator(".demo-profile-switcher");
  await expect(studyBSwitcher.getByRole("option")).toHaveCount(3);
  await expect(studyBSwitcher).toContainText("Estudio Ficticio B");
  await expect(studyBSwitcher.locator('optgroup[label="Socio"]')).toHaveCount(1);
  await expect(studyBSwitcher.locator('optgroup[label="Abogado"]')).toHaveCount(1);
  await expect(studyBSwitcher.locator('optgroup[label="Asistente"]')).toHaveCount(1);
  await expect(studyBSwitcher.locator('optgroup[label="Procurador"]')).toHaveCount(0);
  await expect(studyBSwitcher).toContainText("Abogado Ficticio Estudio B");
  await expect(studyBSwitcher).toContainText("Asistente Ficticio Estudio B");
  await expect(studyBSwitcher).not.toContainText("Socio Ficticio A");
  await studyBSwitcher.getByLabel("Perfil").selectOption({ label: "Asistente Ficticio Estudio B" });
  await studyBSwitcher.getByRole("button", { name: "Cambiar" }).click();
  await expect(page.locator(".user strong")).toHaveText("Asistente Ficticio Estudio B · Asistente");
  await page.locator(".demo-profile-switcher").getByLabel("Perfil").selectOption({ label: "Socio Ficticio B" });
  await page.locator(".demo-profile-switcher").getByRole("button", { name: "Cambiar" }).click();
  await expect(page.locator(".user strong")).toHaveText("Socio Ficticio B · Socio");

  for (const code of [
    "CASO-B-AURORA-001",
    "CASO-B-BOREAL-002",
    "CASO-B-COBALTO-003",
    "CASO-B-DELTA-004",
    "CASO-B-FARO-005",
  ]) {
    await expect(page.getByText(code, { exact: true })).toBeVisible();
  }
  await expect(page.getByText("CASO-FICTICIO-001", { exact: true })).toHaveCount(0);
  await page.goto("/casos/CASO-FICTICIO-001");
  await expect(page.getByText("Caso no disponible")).toBeVisible();

  await page.goto("/clientes");
  await page.getByLabel("Buscar clientes").fill("Cliente Ficticio B — Aurora");
  await expect(page.getByText("Cliente Ficticio B — Aurora", { exact: true })).toBeVisible();
  await page.getByLabel("Buscar clientes").fill("Cliente Ficticio B — Faro");
  await expect(page.getByText("Cliente Ficticio B — Faro", { exact: true })).toBeVisible();
  await page.getByLabel("Buscar clientes").fill("Cliente Ficticio 01");
  await expect(page.getByText("Cliente Ficticio 01", { exact: true })).toHaveCount(0);

  await page.goto("/usuarios");
  await expect(page.getByText("socio-b@example.test", { exact: true })).toBeVisible();
  await expect(page.getByText("abogado-estudio-b@example.test", { exact: true })).toBeVisible();
  await expect(page.getByText("asistente-estudio-b@example.test", { exact: true })).toBeVisible();
  await expect(page.getByText("socio-a@example.test", { exact: true })).toHaveCount(0);

  await page.goto("/reportes");
  const response = await page.request.post("/reportes/exportar");
  expect(response.status()).toBe(200);
  const csv = await response.text();
  expect(csv).toContain("CASO-B-AURORA-001");
  expect(csv).toContain("CASO-B-FARO-005");
  expect(csv).not.toContain("CASO-FICTICIO-001");

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, "abogado-estudio-b@example.test");
  await expect(page.getByText("CASO-B-AURORA-001", { exact: true })).toBeVisible();
  await expect(page.getByText("CASO-B-FARO-005", { exact: true })).toBeVisible();
  await expect(page.getByText("CASO-FICTICIO-001", { exact: true })).toHaveCount(0);
});

test("VOLUME-01 busca registros dentro de 250 casos por estudio", async ({ page }) => {
  await expect(page.getByText("Mostrando 1–11 de 250 casos")).toBeVisible();
  await page.getByRole("button", { name: "Página 2" }).click();
  await expect(page.getByText("Mostrando 12–22 de 250 casos")).toBeVisible();
  await page.getByLabel("Buscar casos").fill("DEMO-A-125");
  await expect(page.getByText("DEMO-A-125", { exact: true })).toBeVisible();
  await expect(page.getByText("Mostrando 1–1 de 1 casos filtrados (250 en el estudio)")).toBeVisible();
  await expect(page.getByText("DEMO-B-125", { exact: true })).toHaveCount(0);

  await page.goto("/clientes");
  await expect(page.getByText("Mostrando 1–11 de 250 clientes")).toBeVisible();
  await page.getByRole("button", { name: "Página siguiente" }).click();
  await expect(page.getByText("Mostrando 12–22 de 250 clientes")).toBeVisible();

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, "socio-b@example.test");
  await expect(page.getByText("Mostrando 1–11 de 250 casos")).toBeVisible();
  await page.getByLabel("Buscar casos").fill("DEMO-B-125");
  await expect(page.getByText("DEMO-B-125", { exact: true })).toBeVisible();
  await expect(page.getByText("Mostrando 1–1 de 1 casos filtrados (250 en el estudio)")).toBeVisible();
  await expect(page.getByText("DEMO-A-125", { exact: true })).toHaveCount(0);
});

test("RESP-01 mantiene las vistas principales dentro del viewport móvil", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const captureEvidence = process.env.CAPTURE_MOBILE_EVIDENCE === "true";

  const expectNoDocumentOverflow = async () => {
    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      html: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    expect(dimensions.html).toBeLessThanOrEqual(dimensions.viewport);
    expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport);
  };

  await page.goto("/casos");
  await expect(page.getByRole("link", { name: "Casos" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();
  await expect(page.getByText("Mostrando 1–11 de 250 casos")).toBeVisible();
  await expect(page.locator(".demo-profile-switcher")).toContainText("Estudio Ficticio A");
  await expectNoDocumentOverflow();
  expect(await page.locator(".table-scroll").evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  if (captureEvidence) await page.screenshot({ path: "docs/evidence/v1.0/mobile-01-casos.png", fullPage: true });

  for (const [route, name] of [["/clientes", "clientes"], ["/reportes", "reportes"], ["/usuarios", "usuarios"]] as const) {
    await page.goto(route);
    await expectNoDocumentOverflow();
    if (route === "/clientes") {
      expect(await page.locator(".table-scroll").evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    }
    if (captureEvidence) await page.screenshot({ path: `docs/evidence/v1.0/mobile-${name}.png`, fullPage: true });
  }

  await expect(page.getByRole("heading", { name: "Usuarios internos" })).toBeVisible();

  for (const [route, name] of [["/casos/CASO-FICTICIO-001", "ficha-caso"], ["/casos/nuevo", "nuevo-caso"], ["/clientes/nuevo", "nuevo-cliente"]] as const) {
    await page.goto(route);
    await expectNoDocumentOverflow();
    if (captureEvidence) await page.screenshot({ path: `docs/evidence/v1.0/mobile-${name}.png`, fullPage: true });
  }
});

test("RESP-02 conserva el fondo de la navegación lateral en páginas largas", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/casos");
  const shellBackground = await page.locator(".app-shell").evaluate((element) => getComputedStyle(element).backgroundImage);
  expect(shellBackground).toContain("linear-gradient");
  await expect(page.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();
  if (process.env.CAPTURE_MOBILE_EVIDENCE === "true") {
    await page.screenshot({ path: "docs/evidence/v1.0/desktop-casos-sidebar.png", fullPage: true });
  }
});

for (const account of [
  { identifier: "asistente-a@example.test", role: "Asistente" },
  { identifier: "procurador-a@example.test", role: "Procurador" },
]) {
  test(`AUTH-02 oculta acciones elevadas al perfil ${account.role}`, async ({
    page,
  }) => {
    await login(page, account.identifier);
    await expect(page.locator(".topbar")).toContainText(account.role);
    await expect(page.getByRole("link", { name: "Usuarios" })).toHaveCount(0);
    await page.goto("/usuarios");
    await expect(page).toHaveURL(/\/casos$/);
    await page.goto("/clientes");
    await expect(
      page.getByRole("button", { name: /Desactivar|Reactivar/ }),
    ).toHaveCount(0);
    await page
      .getByRole("row")
      .filter({ hasText: "Cliente Ficticio 01" })
      .getByRole("link", { name: /Editar/ })
      .click();
    await expect(
      page.getByRole("heading", { name: "Estado del cliente" }),
    ).toHaveCount(0);
    await page.goto("/casos/CASO-FICTICIO-001");
    await expect(page.getByText("Ciclo del caso", { exact: true })).toHaveCount(
      0,
    );
    await page.goto("/reportes");
    await expect(page.getByRole("heading", { name: "Reportes" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Exportar CSV" }),
    ).toHaveCount(0);
    const response = await page.request.post("/reportes/exportar");
    expect(response.status()).toBe(403);
    expect(await response.text()).not.toContain("CASO-FICTICIO-001");
  });
}

test("AUTH-06 permite al Abogado exportar solo sus casos", async ({ page }) => {
  await login(page, "abogado-a@example.test");
  await page.goto("/reportes");
  await expect(page.getByRole("button", { name: "Exportar CSV" })).toBeVisible();
  const response = await page.request.post("/reportes/exportar");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/csv");
  const csv = await response.text();
  expect(csv).toContain("CASO-FICTICIO-001");
  expect(csv).not.toContain("CASO-FICTICIO-002");
  expect(csv).not.toContain("CASO-B-AURORA-001");
  expect(csv).not.toMatch(/RUT|correo|teléfono|Cliente Ficticio/i);
});

test("V1-01 consulta carga y exporta un CSV minimizado como Socio", async ({
  page,
}) => {
  await page.goto("/reportes");
  await expect(page.getByRole("heading", { name: "Reportes" })).toBeVisible();
  await expect(page.getByText("Carga por responsable")).toBeVisible();
  await expect(page.getByRole("cell", { name: "Abogado Ficticio A" })).toBeVisible();
  await expect(page.getByText("Próximos eventos")).toBeVisible();
  await expect(page.getByText("Sin próxima fecha")).toBeVisible();
  const reportResponsible = page.getByRole("combobox", {
    name: "Responsable",
  });
  const reportStage = page.getByRole("combobox", {
    name: "Etapa",
    exact: true,
  });
  const reportStatus = page.getByRole("combobox", {
    name: "Estado",
    exact: true,
  });
  const visualSignatures = await Promise.all(
    [reportResponsible, reportStage, reportStatus].map((control) =>
      control.evaluate((element) => {
        const style = getComputedStyle(element);
        return [
          element.getBoundingClientRect().height,
          style.borderColor,
          style.borderRadius,
          style.backgroundColor,
          style.color,
          style.fontSize,
        ].join("|");
      }),
    ),
  );
  expect(new Set(visualSignatures).size).toBe(1);
  await reportResponsible.fill("abogado ficticio a");
  await reportResponsible.press("Enter");
  await reportStage.selectOption({ label: "Ingreso" });
  await page.getByRole("button", { name: "Aplicar filtros" }).click();
  await expect(page).toHaveURL(/responsable=10000000-0000-4000-8000-000000000202/);
  await expect(page).toHaveURL(/etapa=Ingreso/);
  await expect(page.getByRole("heading", { name: "Casos por etapa" })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar CSV" }).click();
  const download = await downloadPromise;
  const downloadPath = await download.path();
  expect(downloadPath).not.toBeNull();
  const csv = await readFile(downloadPath!, "utf8");
  expect(csv).toContain("Código interno");
  expect(csv).toContain("CASO-FICTICIO-001");
  expect(csv).not.toContain("CASO-FICTICIO-002");
  for (const row of csv.trim().split("\r\n").slice(1))
    expect(row).toContain('"Ingreso"');
  expect(csv).not.toMatch(/RUT|correo|teléfono|Cliente Ficticio/i);
});

test("MVP-07 y MVP-08 buscan, validan, crean y editan con persistencia", async ({
  page,
}) => {
  const suffix = String(Date.now()).slice(-6);
  const clientName = `Cliente E2E ${suffix}`;
  const updatedClientName = `${clientName} actualizado`;
  await page.goto("/clientes");
  await page.getByPlaceholder(/Buscar por nombre/).fill("inexistente");
  await expect(page.getByText("No se encontraron clientes")).toBeVisible();
  await page.getByRole("button", { name: "Limpiar filtros" }).first().click();
  await page.getByRole("link", { name: "+ Nuevo cliente" }).click();
  await expect(page.getByRole("heading", { name: "Documento de información y autorización" })).toBeVisible();
  await expect(page.getByText(/se generará automáticamente una copia imprimible/)).toBeVisible();
  await expect(page.getByText(/Los socios deben aprobar su contenido/)).toBeVisible();
  await page.getByRole("button", { name: "Guardar cliente y generar imprimible" }).click();
  await expect(page.locator(".error-summary")).toContainText(
    "Revise el formulario",
  );
  await page.getByLabel(/Nombre completo/).fill(clientName);
  await page.getByLabel(/RUT/).fill(`555${suffix}`);
  await page
    .getByRole("textbox", { name: /Correo electrónico/ })
    .fill("cliente05@ejemplo.cl");
  await page.getByRole("textbox", { name: /Teléfono/ }).fill("+56 9 1111 2222");
  await page.getByLabel(/Origen o materia/).fill("Consulta laboral ficticia");
  await page.getByRole("button", { name: "Guardar cliente y generar imprimible" }).click();
  await expect(page).toHaveURL(/\/clientes\/[^/]+\/autorizaciones\/[^/]+/);
  await expect(page.getByRole("heading", { name: /Información y autorización/ })).toBeVisible();
  await expect(page.getByText(/PLANTILLA BASE PENDIENTE/)).toBeVisible();
  await expect(page.getByText(/^AUT-/)).toBeVisible();
  await page.getByRole("link", { name: "Volver a editar" }).click();
  await expect(page.getByRole("heading", { name: "Información y autorización de datos personales" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Historial de documentos (1)" })).toBeVisible();
  await expect(page.locator(".authorization-item .status", { hasText: "Pendiente de firma" })).toBeVisible();
  await page.getByRole("button", { name: "Generar nueva versión imprimible" }).click();
  await expect(page).toHaveURL(/\/clientes\/[^/]+\/autorizaciones\/[^/]+/);
  await page.getByRole("link", { name: "Volver a editar" }).click();
  await expect(page.locator(".authorization-item")).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "Historial de documentos (2)" })).toBeVisible();
  await expect(page.locator(".authorization-item").nth(0)).toContainText("Versión 1.1");
  await expect(page.locator(".authorization-item").nth(1)).toContainText("Versión 1.0");
  await page.getByLabel(/Nombre completo/).fill(updatedClientName);
  await page.getByRole("button", { name: "Guardar cliente" }).click();
  await expect(page.getByText(updatedClientName)).toBeVisible();
  await expect(page.getByText(/Mostrando \d+–\d+ de \d+ clientes/)).toBeVisible();
  const updatedRow = page
    .getByRole("row")
    .filter({ hasText: updatedClientName });
  await expect(updatedRow.getByRole("textbox")).toHaveCount(0);
  await updatedRow.getByRole("link", { name: /Editar/ }).click();
  await page
    .getByLabel("Motivo del cambio")
    .fill("Cierre operativo ficticio");
  await page.getByRole("button", { name: "Desactivar cliente" }).click();
  const inactiveRow = page
    .getByRole("row")
    .filter({ hasText: updatedClientName });
  await expect(
    inactiveRow.getByText("Inactivo", { exact: true }),
  ).toBeVisible();
});

test("P2 crea, edita y archiva un caso persistente", async ({ page }) => {
  await page.goto("/casos");
  await page.getByPlaceholder(/Buscar por código/).fill("sin resultado");
  await expect(page.getByText("No se encontraron casos")).toBeVisible();
  await page.getByRole("button", { name: "Limpiar filtros" }).first().click();
  await page.getByRole("link", { name: "+ Nuevo caso" }).click();
  await page.getByRole("button", { name: "Guardar caso" }).click();
  await expect(page.locator(".error-summary")).toContainText(
    "Revise el formulario",
  );
  const clientCombobox = page.getByRole("combobox", {
    name: /Cliente activo/,
  });
  await clientCombobox.fill("cliente ficticio 01");
  await expect(
    page.getByRole("option", { name: "Cliente Ficticio 01", exact: true }),
  ).toBeVisible();
  await clientCombobox.press("ArrowDown");
  await clientCombobox.press("Enter");
  await expect(clientCombobox).toHaveValue("Cliente Ficticio 01");
  await expect(page.locator('input[name="clientId"]')).toHaveValue(
    "10000000-0000-4000-8000-000000000301",
  );
  await page
    .getByLabel(/Materia laboral/)
    .selectOption({ label: "Despido" });
  await page.getByLabel(/Empleador o contraparte/).fill("Empresa Ficticia SpA");
  await page.getByLabel(/Inicio de relación laboral/).fill("2025-01-10");
  await page.getByLabel(/Fecha de despido/).fill("2026-10-10");
  await page.getByLabel(/^Etapa/).selectOption({ label: "Ingreso" });
  await page.getByLabel(/^Título/).fill("x");
  const responsibleCombobox = page.getByRole("combobox", {
    name: /Responsable principal/,
  });
  await responsibleCombobox.fill("abogado ficticio a");
  await expect(
    page
      .locator(".responsible-dropdown")
      .getByRole("option", { name: "Abogado Ficticio A", exact: true }),
  ).toBeVisible();
  await responsibleCombobox.press("Enter");
  const participantCombobox = page.getByRole("combobox", {
    name: "Buscar participante de apoyo",
  });
  await participantCombobox.fill("socio ficticio a");
  await participantCombobox.press("Enter");
  await expect(
    page.getByRole("list", { name: "Participantes seleccionados" }),
  ).toContainText("Socio Ficticio A");
  await page.getByRole("button", { name: "Guardar caso" }).click();
  await expect(page.locator(".error-summary")).toContainText("Revise el formulario");
  await expect(clientCombobox).toHaveValue("Cliente Ficticio 01");
  await expect(page.locator('input[name="clientId"]')).toHaveValue(
    "10000000-0000-4000-8000-000000000301",
  );
  await expect(page.getByLabel(/Materia laboral/)).not.toHaveValue("");
  await expect(page.getByLabel(/^Etapa/)).not.toHaveValue("");
  await expect(responsibleCombobox).toHaveValue("Abogado Ficticio A");
  await expect(page.locator('input[name="responsibleId"]')).toHaveValue(
    "10000000-0000-4000-8000-000000000202",
  );
  await expect(page.locator('input[name="participantIds"]')).toHaveValue(
    "10000000-0000-4000-8000-000000000201",
  );
  await expect(
    page.getByRole("list", { name: "Participantes seleccionados" }),
  ).toContainText("Socio Ficticio A");
  await page.getByLabel(/^Título/).fill("Caso temporal verificable");
  await page.getByRole("button", { name: "Guardar caso" }).click();
  await expect(page.getByRole("heading", { name: /^CASO-/ })).toBeVisible();
  await expect(
    page.getByRole("definition").filter({ hasText: "Socio Ficticio A" }),
  ).toBeVisible();
  await page.locator("a:visible", { hasText: "Editar caso" }).click();
  const editForm = page.locator("form");
  await editForm.getByLabel(/^Título/).fill("Caso temporal actualizado");
  await editForm.getByRole("button", { name: "Guardar caso" }).click();
  await expect(page.getByText("Caso temporal actualizado")).toBeVisible();
  await page
    .locator('input[aria-label="Motivo del cambio"]:visible')
    .fill("Archivo de prueba ficticio");
  await page.locator("button:visible", { hasText: "Archivar" }).click();
  await expect(
    page.getByText("Archivado", { exact: true }).first(),
  ).toBeVisible();
});

test("P3 combina filtros y oculta casos no disponibles", async ({ page }) => {
  await page.goto("/casos");
  const clientFilter = page.getByRole("combobox", {
    name: "Filtrar por cliente",
  });
  await clientFilter.fill("cliente ficticio 01");
  await clientFilter.press("Enter");
  const responsibleFilter = page.getByRole("combobox", {
    name: "Filtrar por responsable",
  });
  await responsibleFilter.fill("abogado ficticio a");
  await responsibleFilter.press("Enter");
  await page.getByLabel("Filtrar por etapa").selectOption({ label: "Ingreso" });
  await expect(
    page.getByText("CASO-FICTICIO-001", { exact: true }),
  ).toBeVisible();
  await page.getByPlaceholder(/Buscar por código/).fill("sin coincidencia");
  await expect(page.getByText("No se encontraron casos")).toBeVisible();
  await page.getByRole("button", { name: "Limpiar filtros" }).click();
  await expect(clientFilter).toHaveValue("");
  await expect(clientFilter).toHaveAttribute("placeholder", "Buscar cliente…");
  await expect(clientFilter).toHaveAttribute("title", "Buscar cliente…");
  await page.goto("/casos/CASO-NO-DISPONIBLE");
  await expect(page.getByText("Caso no disponible")).toBeVisible();
  await expect(page.getByText(/no pertenece al estudio/)).toBeVisible();
});

test("P3 mantiene los filtros tipeables dentro del viewport móvil", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/casos");

  const clientFilter = page.getByRole("combobox", {
    name: "Filtrar por cliente",
  });
  await clientFilter.fill("cliente ficticio a-200");
  const casesDropdown = page.locator(".filter-combobox-dropdown");
  await expect(casesDropdown).toBeVisible();
  await expect
    .poll(() =>
      casesDropdown.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.left >= 0 && bounds.right <= window.innerWidth;
      }),
    )
    .toBe(true);
  await clientFilter.press("Escape");

  await page.goto("/reportes");
  const reportResponsible = page.getByRole("combobox", {
    name: "Responsable",
  });
  await expect(reportResponsible).toHaveValue("");
  await expect(reportResponsible).toHaveAttribute(
    "placeholder",
    "Buscar responsable…",
  );
  await expect(reportResponsible).toHaveAttribute(
    "title",
    "Buscar responsable…",
  );
  await reportResponsible.fill("abogado ficticio a");
  const reportDropdown = page.locator(".filter-combobox-dropdown");
  await expect(reportDropdown).toBeVisible();
  await expect
    .poll(() =>
      reportDropdown.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.left >= 0 && bounds.right <= window.innerWidth;
      }),
    )
    .toBe(true);
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    )
    .toBe(true);
});

test("P2 filtra clientes y mantiene el combobox dentro del formulario móvil", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/casos/nuevo");
  const combobox = page.getByRole("combobox", { name: /Cliente activo/ });

  await combobox.fill("cliente inexistente");
  await expect(page.getByText("No hay clientes coincidentes.")).toBeVisible();
  await combobox.press("Escape");
  await expect(combobox).toHaveAttribute("aria-expanded", "false");

  await combobox.fill("ficticio 03");
  await expect(
    page.getByRole("option", { name: "Cliente Ficticio 03", exact: true }),
  ).toBeVisible();
  await combobox.press("Enter");
  await expect(page.locator('input[name="clientId"]')).toHaveValue(
    "10000000-0000-4000-8000-000000000302",
  );
  const participantCombobox = page.getByRole("combobox", {
    name: "Buscar participante de apoyo",
  });
  const responsibleCombobox = page.getByRole("combobox", {
    name: /Responsable principal/,
  });
  await responsibleCombobox.fill("abogado ficticio a");
  await responsibleCombobox.press("Enter");
  await participantCombobox.fill("socio ficticio a");
  const participantDropdown = page.locator(".participant-dropdown");
  await expect(participantDropdown).toBeVisible();
  await expect
    .poll(() =>
      participantDropdown.evaluate((element) => {
        const dropdown = element.getBoundingClientRect();
        const field = element.parentElement?.getBoundingClientRect();
        return Boolean(
          field &&
            dropdown.left >= field.left - 1 &&
            dropdown.right <= field.right + 1 &&
            dropdown.height <= 330,
        );
      }),
    )
    .toBe(true);
  await participantCombobox.press("Enter");
  await expect(
    page.getByRole("list", { name: "Participantes seleccionados" }),
  ).toContainText("Socio Ficticio A");
  await expect
    .poll(() =>
      page.locator(".form-card").evaluate(
        (element) => element.scrollWidth <= element.clientWidth,
      ),
    )
    .toBe(true);
});

test("P5 registra una caducidad manual sin calcular plazos", async ({
  page,
}) => {
  const dateTitle = `Referencia manual E2E ${String(Date.now()).slice(-6)}`;
  await page.goto("/casos/CASO-FICTICIO-001/fechas/nueva");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByLabel(/^Tipo/).selectOption({ label: "Caducidad manual" });
  await page.getByLabel(/^Título/).fill(dateTitle);
  const datePicker = page.getByLabel(/Fecha \(DD\/MM\/AAAA\)/);
  const hourPicker = page.getByLabel("Hora", { exact: true });
  const minutePicker = page.getByLabel("Minuto", { exact: true });
  await expect(datePicker).toHaveAttribute("type", "date");
  await datePicker.fill("2026-12-15");
  await hourPicker.selectOption("09");
  await minutePicker.selectOption("15");
  await hourPicker.selectOption("10");
  await minutePicker.selectOption("30");
  await page.getByLabel(/^Fuente/).fill("Documento ficticio revisado");
  await page.getByLabel(/^Observación/).fill("Nota ficticia visible");
  await page.getByRole("button", { name: "Guardar fecha" }).click();
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Selecciona un responsable" }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(datePicker).toHaveValue("2026-12-15");
  await expect(hourPicker).toHaveValue("10");
  await expect(minutePicker).toHaveValue("30");
  await page
    .getByLabel(/^Responsable/)
    .selectOption({ label: "Abogado Ficticio A" });
  await page.getByRole("button", { name: "Guardar fecha" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByText(dateTitle, { exact: true })).toBeVisible();
  await expect(
    page
      .getByRole("listitem")
      .filter({ hasText: dateTitle })
      .getByText("Fuente: Documento ficticio revisado"),
  ).toBeVisible();
  const relevantDate = page.getByRole("listitem").filter({ hasText: dateTitle });
  await expect(relevantDate).toContainText("10:30");
  await expect(relevantDate).toContainText("Nota: Nota ficticia visible");
  await expect(page).toHaveURL(/\/casos\/CASO-FICTICIO-001$/);
});

test("P5 mantiene los selectores de fecha y hora dentro del modal móvil", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/casos/CASO-FICTICIO-001/fechas/nueva");

  const dialog = page.getByRole("dialog");
  const datePicker = page.getByLabel(/Fecha \(DD\/MM\/AAAA\)/);
  const hourPicker = page.getByLabel("Hora", { exact: true });
  const minutePicker = page.getByLabel("Minuto", { exact: true });

  await expect(dialog).toBeVisible();
  await expect(datePicker).toBeVisible();
  await expect(hourPicker).toBeVisible();
  await expect(minutePicker).toBeVisible();
  await expect(datePicker).toHaveAttribute("type", "date");
  await expect
    .poll(() =>
      dialog.evaluate((element) => element.scrollWidth <= element.clientWidth),
    )
    .toBe(true);
});

test("el modal gestiona foco y Escape", async ({ page }) => {
  await page.goto("/casos/CASO-FICTICIO-001/estado");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByLabel("Cerrar")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/casos\/CASO-FICTICIO-001$/);
});

test("confirmar un modal no lo revive al navegar atrás", async ({ page }) => {
  await page.goto("/casos");
  await page.goto("/casos/CASO-FICTICIO-001/estado");
  await expect(page.getByRole("dialog")).toBeVisible();
  const currentStage = (await page.locator(".current-state .tag").textContent())?.trim() ?? "Ingreso";
  const targetStage = currentStage === "Clasificación" ? "Ingreso" : "Clasificación";
  await page.getByLabel(/Nueva etapa/).selectOption({ label: targetStage });
  await page.getByLabel(/Motivo u observación/).fill("Cambio ficticio verificado");
  await page.getByRole("button", { name: "Confirmar cambio" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  const latestHistory = page.getByTestId("case-history").getByRole("listitem").first();
  await expect(latestHistory).toContainText(`${currentStage} → ${targetStage}`);
  await expect(latestHistory).toContainText("Cambio ficticio verificado");

  await page.goBack();

  await expect(page).toHaveURL(/\/casos$/);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("P4 muestra historial y cancelar no agrega eventos", async ({ page }) => {
  await page.goto("/casos/CASO-FICTICIO-001");
  const history = page.getByTestId("case-history");
  await expect(history).toBeVisible();
  const before = await history.getByRole("listitem").count();
  await page.getByRole("link", { name: "Cambiar etapa" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("link", { name: "Cancelar" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(history.getByRole("listitem")).toHaveCount(before);
});

for (const viewport of [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "mobile", width: 390, height: 844 },
]) {
  test(`pantallas sin desborde de página en ${viewport.name}`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.setViewportSize(viewport);
    for (const path of [
      "/",
      "/casos",
      "/casos/nuevo",
      "/casos/CASO-001",
      "/casos/CASO-001/estado",
      "/casos/CASO-001/fechas/nueva",
      "/clientes",
      "/clientes/nuevo",
      "/reportes",
    ]) {
      await page.goto(path);
      await expect(page.locator("body")).toBeVisible();
      const overflow = await page.evaluate(() => ({
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        elements: Array.from(document.querySelectorAll("body *"))
          .map((element) => {
            const rect = element.getBoundingClientRect();
            return {
              element: `${element.tagName.toLowerCase()}.${Array.from(element.classList).join(".")}`,
              left: Math.round(rect.left),
              right: Math.round(rect.right),
              width: Math.round(rect.width),
            };
          })
          .filter(
            ({ left, right }) => left < -1 || right > window.innerWidth + 1,
          )
          .slice(0, 8),
      }));
      expect(
        overflow.documentWidth,
        `${path} presenta desborde horizontal: ${JSON.stringify(overflow)}`,
      ).toBeLessThanOrEqual(overflow.viewportWidth + 1);
    }
  });
}
