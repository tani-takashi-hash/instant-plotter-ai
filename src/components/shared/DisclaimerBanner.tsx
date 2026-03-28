export function DisclaimerBanner() {
  return (
    <div
      className="w-full py-2 px-4 text-center text-sm font-medium"
      style={{
        backgroundColor: "#fff8e6",
        borderBottom: "1px solid #f0d080",
        color: "#7a5c00",
      }}
    >
      <span className="mr-1">⚠</span>
      本結果は概算であり、実際の建築には必ず建築士・不動産専門家にご確認ください。
      法規制の解釈・適用は自治体や敷地条件により異なります。
    </div>
  );
}
