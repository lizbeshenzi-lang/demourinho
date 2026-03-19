import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

const indexHtml = readFileSync(resolve(__dirname, "../../index.html"), "utf-8");

describe("Security Headers in index.html", () => {
  it("should have X-Content-Type-Options nosniff", () => {
    expect(indexHtml).toContain('http-equiv="X-Content-Type-Options" content="nosniff"');
  });

  it("should have X-Frame-Options SAMEORIGIN", () => {
    expect(indexHtml).toContain('http-equiv="X-Frame-Options" content="SAMEORIGIN"');
  });

  it("should have a Content-Security-Policy", () => {
    expect(indexHtml).toContain('http-equiv="Content-Security-Policy"');
  });

  it("should restrict script-src to self", () => {
    expect(indexHtml).toMatch(/script-src\s+'self'/);
  });

  it("should restrict frame-ancestors to none", () => {
    expect(indexHtml).toMatch(/frame-ancestors\s+'none'/);
  });

  it("should set base-uri to self", () => {
    expect(indexHtml).toMatch(/base-uri\s+'self'/);
  });

  it("should set form-action to self", () => {
    expect(indexHtml).toMatch(/form-action\s+'self'/);
  });

  it("should have Permissions-Policy disabling sensitive APIs", () => {
    const meta = indexHtml.match(/Permissions-Policy"\s+content="([^"]*)"/);
    expect(meta).not.toBeNull();
    const policy = meta![1];
    for (const api of ["camera", "microphone", "geolocation", "payment", "usb"]) {
      expect(policy).toContain(`${api}=()`);
    }
  });

  it("should have strict referrer policy", () => {
    expect(indexHtml).toContain('name="referrer" content="strict-origin-when-cross-origin"');
  });

  it("should have robots meta tag", () => {
    expect(indexHtml).toContain('name="robots"');
  });

  it("should have HSTS header with preload", () => {
    expect(indexHtml).toMatch(/http-equiv="Strict-Transport-Security"\s+content="[^"]*max-age=31536000[^"]*preload[^"]*"/);
  });

  it("should not load any external scripts", () => {
    const externalScripts = indexHtml.match(/<script[^>]+src=["']https?:\/\//g);
    expect(externalScripts).toBeNull();
  });

  it("should not load any external stylesheets", () => {
    const externalStyles = indexHtml.match(/<link[^>]+href=["']https?:\/\/[^"']*\.css/g);
    expect(externalStyles).toBeNull();
  });
});
