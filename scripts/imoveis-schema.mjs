const requiredTextFields = ['titulo', 'slug', 'tipo', 'finalidade', 'cidade', 'bairro', 'resumo', 'descricao'];
const numericFields = ['preco', 'area', 'quartos', 'suites', 'vagas'];

const hasText = value => typeof value === 'string' && value.trim().length > 0;
const hasNumber = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;

export function validatePropertyDraft(property = {}) {
  const missingRequired = [];
  const invalidFields = [];
  const warnings = [];

  for (const field of requiredTextFields) {
    if (!hasText(property[field])) missingRequired.push(field);
  }
  if (!hasNumber(property.area)) invalidFields.push('area');
  for (const field of numericFields.filter(key => key !== 'area')) {
    if (property[field] != null && !hasNumber(property[field])) invalidFields.push(field);
  }

  if (!property.capa?.id) missingRequired.push('capa');
  if (!hasText(property.capa?.altText)) missingRequired.push('capa.altText');
  if (!Array.isArray(property.galeria) || property.galeria.length === 0) {
    missingRequired.push('galeria');
  } else if (property.galeria.some(image => !image?.id)) {
    missingRequired.push('galeria.imagem');
  } else if (property.galeria.some(image => !hasText(image?.altText))) {
    missingRequired.push('galeria.altText');
  }

  if (property.preco == null) warnings.push('O imóvel será exibido como Valor sob consulta.');
  if (property.status && !['draft', 'published', 'paused', 'sold', 'rented', 'archived'].includes(property.status)) {
    invalidFields.push('status');
  }

  const canPublish = missingRequired.length === 0 && invalidFields.length === 0;
  let nextAction = 'Cadastro pronto para publicação.';
  if (missingRequired.length) nextAction = `Preencha os campos obrigatórios: ${missingRequired.join(', ')}.`;
  else if (invalidFields.length) nextAction = `Corrija os campos inválidos: ${invalidFields.join(', ')}.`;

  return { canPublish, missingRequired, invalidFields, warnings, nextAction };
}
