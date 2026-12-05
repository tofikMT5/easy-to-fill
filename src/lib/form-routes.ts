export function getFormUrl(code: string): string {
  switch (code) {
    case "1-a":
      return "/operator/income-certificate";
    case "2-a":
      return "/operator/caste-certificate";
    case "2-b":
      return "/operator/bonafide-certificate";
    case "8-a":
      return "/operator/death-certificate";
    case "8-b":
      return "/operator/birth-certificate";
    case "7-c":
      return "/operator/pension";
    default:
      return `/operator/fill/${code}`;
  }
}

export function getFormPdfUrl(code: string): string {
  switch (code) {
    case "1-a":
      return "/Aay%20Praman%20Patra%20(Income).pdf";
    case "2-a":
      return "/Jaati%20Praman%20Patra%20(Caste).pdf";
    case "2-b":
      return "/mool-niwas-form.pdf";
    case "7-c":
      return "/Pension-Form.pdf";
    case "8-a":
      return "/Mrityu%20Praman%20Patra.pdf";
    case "8-b":
      return "/Janm%20Praman%20Patra.pdf";
    default:
      return `/api/forms/${encodeURIComponent(code)}/template`;
  }
}
