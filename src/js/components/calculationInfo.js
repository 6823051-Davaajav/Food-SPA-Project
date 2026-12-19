export function renderCalculationInfo(en) {
  return `<details class="calculation-info mb-4" open>
    <summary class="has-text-weight-semibold">${en ? "How to calculate" : "Тооцоолох заавар"}</summary>
    <div class="notification is-info is-light mt-3">
      ${en ? "Select one or more foods in the sidebar and enter their weights. Amount = value per 100 g × weight ÷ 100."
        : "Зүүн жагсаалтаас нэг буюу хэд хэдэн хүнс сонгож, жинг граммаар оруулна. Хэмжээ = 100 граммын утга × жин ÷ 100."}
    </div>
    <div class="notification is-warning is-light">
      ${en ? "The comparison uses the supplied educational reference dataset, not personal dietary advice. A dash means data is unavailable, not zero."
        : "Харьцуулалт нь сургалтын жишиг өгөгдөлд үндэслэнэ. Хувь хүний хооллолтын зөвлөгөө биш. Зураас (—) нь мэдээлэл байхгүйг илэрхийлнэ, тэг гэсэн үг биш."}
    </div>
  </details>`;
}
