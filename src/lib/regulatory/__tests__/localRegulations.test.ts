import { describe, expect, it } from "vitest";
import { calculateLocalRegulations } from "../localRegulations";

describe("calculateLocalRegulations", () => {
  it("東京: 床面積1000㎡以上で駐車場付置義務発生", () => {
    const result = calculateLocalRegulations({
      city: "tokyo",
      totalFloorArea: 1200,
      unitCount: 10,
      siteArea: 300,
    });
    expect(result.requiredParkingSpaces).toBe(10); // 1台/戸
    expect(result.appliedCity).toBe("tokyo");
  });

  it("東京: 床面積1000㎡未満・5戸未満で駐車場不要", () => {
    const result = calculateLocalRegulations({
      city: "tokyo",
      totalFloorArea: 800,
      unitCount: 4,
      siteArea: 200,
    });
    expect(result.requiredParkingSpaces).toBe(0);
  });

  it("東京: 戸数が閾値以上なら床面積未満でも駐車場付置義務", () => {
    const result = calculateLocalRegulations({
      city: "tokyo",
      totalFloorArea: 500,
      unitCount: 5,
      siteArea: 200,
    });
    expect(result.requiredParkingSpaces).toBe(5);
  });

  it("東京: 最低住戸面積25㎡", () => {
    const result = calculateLocalRegulations({
      city: "tokyo",
      totalFloorArea: 1000,
      unitCount: 10,
      siteArea: 300,
    });
    expect(result.minimumUnitSize).toBe(25);
  });

  it("大阪: 最低住戸面積18㎡", () => {
    const result = calculateLocalRegulations({
      city: "osaka",
      totalFloorArea: 1000,
      unitCount: 10,
      siteArea: 300,
    });
    expect(result.minimumUnitSize).toBe(18);
  });

  it("緑化面積: 敷地面積×緑化率", () => {
    // 東京: 緑化率15%、敷地200㎡ → 30㎡
    const result = calculateLocalRegulations({
      city: "tokyo",
      totalFloorArea: 1000,
      unitCount: 10,
      siteArea: 200,
    });
    expect(result.requiredGreenArea).toBeCloseTo(30);
  });

  it("ごみ置き場: 住戸数×係数", () => {
    // 東京: 0.8㎡/戸、10戸 → 8㎡
    const result = calculateLocalRegulations({
      city: "tokyo",
      totalFloorArea: 1000,
      unitCount: 10,
      siteArea: 200,
    });
    expect(result.requiredTrashArea).toBeCloseTo(8);
  });

  it("未登録都市はデフォルト値を適用", () => {
    const result = calculateLocalRegulations({
      city: "unknownCity",
      totalFloorArea: 1000,
      unitCount: 10,
      siteArea: 300,
    });
    expect(result.appliedCity).toBe("default");
    expect(result.minimumUnitSize).toBe(20);
  });

  it("ユーザーオーバーライドが適用される", () => {
    const result = calculateLocalRegulations({
      city: "tokyo",
      totalFloorArea: 1000,
      unitCount: 10,
      siteArea: 300,
      userOverrides: {
        requiredParkingSpaces: 5,
        minimumUnitSize: 30,
      },
    });
    expect(result.requiredParkingSpaces).toBe(5);
    expect(result.minimumUnitSize).toBe(30);
    expect(result.isUserOverridden).toBe(true);
  });

  it("緑化率のユーザーオーバーライド", () => {
    // 敷地300㎡、緑化率20%指定 → 60㎡
    const result = calculateLocalRegulations({
      city: "tokyo",
      totalFloorArea: 1000,
      unitCount: 10,
      siteArea: 300,
      userOverrides: { requiredGreenRatio: 20 },
    });
    expect(result.requiredGreenArea).toBeCloseTo(60);
    expect(result.isUserOverridden).toBe(true);
  });

  it("大文字・スペースの都市名も正規化される", () => {
    const result = calculateLocalRegulations({
      city: " Tokyo ",
      totalFloorArea: 1000,
      unitCount: 10,
      siteArea: 300,
    });
    expect(result.appliedCity).toBe("tokyo");
  });

  it("オーバーライドなしの場合 isUserOverridden は false", () => {
    const result = calculateLocalRegulations({
      city: "tokyo",
      totalFloorArea: 1000,
      unitCount: 10,
      siteArea: 300,
    });
    expect(result.isUserOverridden).toBe(false);
  });
});
