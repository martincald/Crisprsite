// APA entries copied from the paper's bibliography (reference/docs/paper-full.pdf, pages 8 to 9).
export type Source = { text: string; title: string; after: string; url: string };

export const SOURCES: Source[] = [
  {
    text: 'Associação Brasileira das Indústrias Exportadoras de Carnes. (2025). ',
    title: 'Beef report 2025',
    after: '.',
    url: 'https://abiec.com.br/wp-content/uploads/2025/07/Beef-Report-2025-ENG-WEB.pdf',
  },
  {
    text: 'Centers for Disease Control and Prevention. (2024a). ',
    title: 'About vector-borne diseases',
    after: '.',
    url: 'https://www.cdc.gov/vector-borne-diseases/about/index.html',
  },
  {
    text: 'Centers for Disease Control and Prevention. (2024b). ',
    title: 'What is sickle cell trait?',
    after: '',
    url: 'https://www.cdc.gov/sickle-cell/sickle-cell-trait/index.html',
  },
  {
    text: 'Convention on Biological Diversity. (2018). ',
    title: 'Decision 14/19: Synthetic biology',
    after: '.',
    url: 'https://www.cbd.int/doc/decisions/cop-14/cop-14-dec-19-en.pdf',
  },
  {
    text: 'Embrapa. (2025, May 13). ',
    title: 'Bezerros geneticamente editados nascem pela primeira vez no Brasil',
    after: '.',
    url: 'https://www.embrapa.br/agencia-de-noticias-embrapa/busca-de-noticias/-/noticia/100442233/bezerros-geneticamente-editados-nascem-pela-primeira-vez-no-brasil',
  },
  {
    text: 'Grisi, L., Leite, R. C., Martins, J. R. S., Barros, A. T. M., Andreotti, R., Cançado, P. H. D., Pérez de León, A. A., Pereira, J. B., & Villela, H. S. (2014). Reassessment of the potential economic impact of cattle parasites in Brazil. ',
    title: 'Revista Brasileira de Parasitologia Veterinária, 23',
    after: '(2), 150–156.',
    url: 'https://doi.org/10.1590/S1984-29612014042',
  },
  {
    text: 'Hussein, H. E., Johnson, W. C., Taus, N. S., Suarez, C. E., Scoles, G. A., & Ueti, M. W. (2019). Silencing expression of the Rhipicephalus microplus vitellogenin receptor gene blocks Babesia bovis transmission and interferes with oocyte maturation. ',
    title: 'Parasites & Vectors, 12',
    after: ', 7.',
    url: 'https://doi.org/10.1186/s13071-018-3270-1',
  },
  {
    text: 'Klafke, G. M., Golo, P. S., Monteiro, C. M. O., Costa-Júnior, L. M., & Reck, J. (2024). Brazil’s battle against Rhipicephalus (Boophilus) microplus ticks: Current strategies and future directions. ',
    title: 'Revista Brasileira de Parasitologia Veterinária, 33',
    after: '(2), e002424.',
    url: 'https://doi.org/10.1590/S1984-29612024026',
  },
  {
    text: 'Oliveira, P. A., Ruas, J. L., Riet-Correa, F., Coelho, A. C. B., Santos, B. L., Marcolongo-Pereira, C., Sallis, E. S. V., & Schild, A. L. (2017). Doenças parasitárias em bovinos e ovinos no sul do Brasil: Frequência e estimativa de perdas econômicas. ',
    title: 'Pesquisa Veterinária Brasileira, 37',
    after: '(8), 797–801.',
    url: 'https://doi.org/10.1590/S0100-736X2017000800003',
  },
  {
    text: 'Rodríguez, M., Massard, C. L., da Fonseca, A. H., Ramos, N. F., Machado, H., Labarta, V., & de la Fuente, J. (1995). Effect of vaccination with a recombinant Bm86 antigen preparation on natural infestations of Boophilus microplus in grazing dairy and beef pure and cross-bred cattle in Brazil. ',
    title: 'Vaccine, 13',
    after: '(18), 1804–1808.',
    url: 'https://doi.org/10.1016/0264-410X(95)00119-L',
  },
];

/** Cited in the paper's text but missing from its bibliography. */
export const MISSING_SOURCES = [
  'Carvalho, 2025',
  'CDC, 2026',
  'García et al., 2019',
  'Narladkar, 2018',
  'USDA APHIS, n.d.',
  'Verdú et al., 2018',
  'Williams et al., 2005',
  'WHO, 2024',
  'World Population Review, 2026',
];
