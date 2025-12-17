class ReportProcessor {
    constructor() {
        this.reports = new Map(); // Используем Map для хранения отчетов по имени файла
        this.consolidatedData = [];
        this.summaryData = {};
        this.chart = null;
        this.processedFiles = new Set(); // Для отслеживания уже обработанных файлов
        
        // Структура СФО формы
        this.sfoStructure = {
            supervisionTypes: [
                "Всего по Управлению",
                "Государственный ветеринарный контроль (надзор)",
                "Государственный контроль (надзор) в области обращения с животными",
                "Государственный контроль (надзор) в сфере обращения лекарственных средств",
                "Государственный контроль (надзор) на Госгранице и транспорте",
                "Государственный карантинный фитосанитарный контроль (надзор)",
                "Государственный карантинный фитосанитарный контроль (надзор) на Госгранице и транспорте",
                "Государственный контроль (надзор) в области семеноводства в отношении семян сельскохозяйственных растений",
                "Государственный контроль (надзор) в области обеспечения качества и безопасности зерна и продуктов переработки зерна",
                "Государственный контроль (надзор) в области безопасного обращения с пестицидами и агрохимикатами",
                "Государственный земельный контроль (надзор)"
            ],
            indicators: [
                "Проведено КНМ, всего, ед",
                "в т.ч.: плановые проверки, ед.",
                "в т.ч.: внеплановые проверки, ед.",
                "в т.ч.: КНМ без взаимодействия (наблюдение, выездное обследование), ед.",
                "в т. ч.: спецрежимы госконтроля (мониторинг и др.), ед.",
                "в т.ч.: иные КНМ, ед.",
                "Проведено профилактических мероприятий, всего, ед.",
                "в т.ч.: объявлено предостережений, ед.",
                "в т.ч. проведено профвизитов, ед.",
                "в т.ч. проведено консультирований, ед.",
                "в т.ч.: информирований, ед.",
                "в т.ч.: проведено других профмероприятий, ед.",
                "Досмотрено грузов, т.",
                "Досмотрено транспортных средств, ед.",
                "Выдано разрешительных документов, ед.",
                "Проведено досмотров, ед.",
                "Выявлено нарушений, всего",
                "в т.ч. с помощью ИС 'Меркурий', 'Веста', 'Сатурн', 'Аргус-Фито' и др., ед.",
                "Составлено протоколов, ед.",
                "Вынесено постановлений, ед.",
                "Выдано предписаний,ед.",
                "Выдано предупреждений, ед.",
                "Выдано представлений, ед.",
                "Наложено штрафов, тыс.руб.",
                "Взыскано штрафов, тыс.руб.",
                "Отозвано деклараций, ед.",
                "Выявлено карантинных объектов при ввозе на территорию РФ, случаев",
                "Количество выявленных свалок, ед.",
                "Количество ликвидированных, рекультивированных свалок, ед.",
                "Количество выявленных карьеров, ед.",
                "Количество ликвидированных карьеров, ед.",
                "Площадь выявленного зарастания, га.",
                "Сумма рассчитанного ущерба, тыс. руб.",
                "Фактическая численность госинспекторов надзорных отделов, ед."
            ],
            // Маппинг сокращенных названий к полным
            supervisionMapping: {
                "ветеринарный": "Государственный ветеринарный контроль (надзор)",
                "ветконтроль": "Государственный ветеринарный контроль (надзор)",
                "животные": "Государственный контроль (надзор) в области обращения с животными",
                "лекарств": "Государственный контроль (надзор) в сфере обращения лекарственных средств",
                "лекарственных": "Государственный контроль (надзор) в сфере обращения лекарственных средств",
                "госгранице": "Государственный контроль (надзор) на Госгранице и транспорте",
                "транспорт": "Государственный контроль (надзор) на Госгранице и транспорте",
                "фитосанитарный": "Государственный карантинный фитосанитарный контроль (надзор)",
                "карантин": "Государственный карантинный фитосанитарный контроль (надзор)",
                "семеноводство": "Государственный контроль (надзор) в области семеноводства в отношении семян сельскохозяйственных растений",
                "семена": "Государственный контроль (надзор) в области семеноводства в отношении семян сельскохозяйственных растений",
                "зерно": "Государственный контроль (надзор) в области обеспечения качества и безопасности зерна и продуктов переработки зерна",
                "пестициды": "Государственный контроль (надзор) в области безопасного обращения с пестицидами и агрохимикатами",
                "агрохимикаты": "Государственный контроль (надзор) в области безопасного обращения с пестицидами и агрохимикатами",
                "земельный": "Государственный земельный контроль (надзор)",
                "земля": "Государственный земельный контроль (надзор)"
            }
        };
        
        this.initializeEventListeners();
        this.setDefaultDate();
        this.initializeSFOStructure();
    }

    initializeEventListeners() {
        // Загрузка файлов
        const dropArea = document.getElementById('dropArea');
        const fileInput = document.getElementById('fileInput');
        
        dropArea.addEventListener('click', () => fileInput.click());
        
        dropArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropArea.style.backgroundColor = '#e3f2fd';
        });
        
        dropArea.addEventListener('dragleave', () => {
            dropArea.style.backgroundColor = '#f8f9fa';
        });
        
        dropArea.addEventListener('drop', (e) => {
            e.preventDefault();
            dropArea.style.backgroundColor = '#f8f9fa';
            this.handleFiles(e.dataTransfer.files);
        });
        
        fileInput.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
            // Сбрасываем значение input, чтобы можно было загрузить тот же файл снова
            fileInput.value = '';
        });

        // Вкладки
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Экспорт
        document.getElementById('exportSFO').addEventListener('click', () => {
            this.exportSFO();
        });
        
        document.getElementById('exportSummary').addEventListener('click', () => {
            this.exportSummary();
        });
        
        document.getElementById('exportJSON').addEventListener('click', () => {
            this.exportJSON();
        });

        // Шаблоны
        document.getElementById('downloadReportTemplate').addEventListener('click', () => {
            this.downloadReportTemplate();
        });
        
        document.getElementById('downloadSFOTemplate').addEventListener('click', () => {
            this.downloadSFOTemplate();
        });

        // Модальное окно
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });
        
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('infoModal');
            if (e.target === modal) {
                this.closeModal();
            }
        });

        // Создаем контейнер для кнопок
        const buttonContainer = document.createElement('div');
        buttonContainer.style.display = 'flex';
        buttonContainer.style.gap = '10px';
        buttonContainer.style.marginTop = '10px';
        buttonContainer.style.flexWrap = 'wrap';
        
        // Кнопка очистки всех отчетов
        const clearAllBtn = document.createElement('button');
        clearAllBtn.className = 'btn btn-warning';
        clearAllBtn.innerHTML = '<i class="fas fa-trash"></i> Очистить все отчеты';
        clearAllBtn.addEventListener('click', () => this.clearAllReports());
        
        // Кнопка проверки корректности данных
        const validateBtn = document.createElement('button');
        validateBtn.className = 'btn btn-info';
        validateBtn.innerHTML = '<i class="fas fa-check-circle"></i> Проверить корректность';
        validateBtn.addEventListener('click', () => this.validateIndicators());
        
        // Добавляем кнопки в контейнер
        buttonContainer.appendChild(clearAllBtn);
        buttonContainer.appendChild(validateBtn);
        
        // Добавляем контейнер в секцию загрузки
        document.querySelector('.upload-section').appendChild(buttonContainer);
    }

    initializeSFOStructure() {
        // Инициализация структуры данных СФО
        this.consolidatedData = this.sfoStructure.indicators.map(indicator => {
            const item = {
                indicator: indicator,
                data: {}
            };
            
            // Создаем структуру для каждого вида надзора
            this.sfoStructure.supervisionTypes.forEach(supervision => {
                item.data[supervision] = {
                    2024: null,
                    2025: null,
                    diff: null
                };
            });
            
            return item;
        });
    }

    setDefaultDate() {
        const today = new Date();
        this.reportYear = today.getFullYear();
    }

    async handleFiles(files) {
        const fileList = document.getElementById('fileList');
        
        for (let file of files) {
            if (!file.name.match(/\.(xlsx|xls)$/i)) {
                this.showError(`Файл ${file.name} не является Excel файлом`);
                continue;
            }
            
            // Проверяем, не загружен ли уже этот файл
            if (this.processedFiles.has(file.name)) {
                this.showWarning(`Файл "${file.name}" уже был загружен. Для повторной загрузки сначала удалите его.`);
                continue;
            }
            
            try {
                const data = await this.readExcelFile(file);
                const reportData = this.parseSupervisionReport(data, file.name);
                
                // Сохраняем отчет
                this.reports.set(file.name, {
                    name: file.name,
                    data: reportData,
                    type: reportData.supervisionType
                });
                
                this.processedFiles.add(file.name);
                this.addFileToList(file.name, true, reportData.supervisionType);
                
            } catch (error) {
                this.addFileToList(file.name, false, error.message);
                console.error('Ошибка чтения файла:', error);
            }
        }
        
        if (this.reports.size > 0) {
            this.processReports();
        }
    }

    readExcelFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                    const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
                    resolve(jsonData);
                } catch (error) {
                    reject(new Error('Ошибка парсинга Excel файла'));
                }
            };
            
            reader.onerror = () => reject(new Error('Ошибка чтения файла'));
            reader.readAsArrayBuffer(file);
        });
    }

    parseSupervisionReport(data, fileName) {
        // Парсим отчет надзора согласно предоставленной структуре
        const report = {
            fileName: fileName,
            supervisionType: this.extractSupervisionType(data, fileName),
            indicators: {},
            years: [2024, 2025]
        };
        
        // Находим строки с показателями (начиная с 4 строки)
        let currentIndicator = null;
        
        for (let i = 3; i < data.length; i++) {
            const row = data[i];
            if (!row || row.length === 0) continue;
            
            const cellA = String(row[0] || '').trim();
            const cellB = row[1];
            const cellC = row[2];
            
            if (cellA) {
                // Это строка с показателем
                currentIndicator = this.normalizeIndicatorName(cellA);
                
                // Сохраняем значения за оба года
                if (currentIndicator) {
                    report.indicators[currentIndicator] = {
                        2024: this.parseNumber(cellB),
                        2025: this.parseNumber(cellC),
                        diff: this.parseNumber(cellC) - this.parseNumber(cellB)
                    };
                }
            }
        }
        
        // Проверяем, что отчет содержит данные
        if (Object.keys(report.indicators).length === 0) {
            throw new Error('В файле не найдены данные показателей');
        }
        
        if (!report.supervisionType) {
            throw new Error('Не удалось определить вид надзора');
        }
        
        return report;
    }

    extractSupervisionType(data, fileName) {
        // Маппинг для определения вида надзора по имени файла
        const fileNameMapping = {
            // Лекарственные средства
            'Государственный контроль (надзор) в сфере обращения лекарственных средств.xlsx': 
                'Государственный контроль (надзор) в сфере обращения лекарственных средств',
            
            // Ветконтроль на границе
            'Государственный ветеринарный контроль (надзор) на Госгранице и транспорте.xlsx': 
                'Государственный ветеринарный контроль (надзор) на Госгранице и транспорте',
            
            // Семеноводство
            'Государственный контроль (надзор) в области семеноводства в отношении семян сельскохозяйственных растений.xlsx': 
                'Государственный контроль (надзор) в области семеноводства в отношении семян сельскохозяйственных растений',
            
            // Зерно
            'Государственный контроль (надзор) в области обеспечения качества и безопасности зерна и продуктов переработки зерна.xlsx': 
                'Государственный контроль (надзор) в области обеспечения качества и безопасности зерна и продуктов переработки зерна',
            
            // Пестициды
            'Государственный контроль (надзор) в области безопасного обращения с пестицидами и агрохимикатами.xlsx': 
                'Государственный контроль (надзор) в области безопасного обращения с пестицидами и агрохимикатами',
            
            // Ветконтроль
            'Государственный ветеринарный контроль (надзор).xlsx': 
                'Государственный ветеринарный контроль (надзор)',
            
            // Животные
            'Государственный контроль (надзор) в области обращения с животными.xlsx': 
                'Государственный контроль (надзор) в области обращения с животными',
            
            // Фитосанитарный
            'Государственный карантинный фитосанитарный контроль (надзор).xlsx': 
                'Государственный карантинный фитосанитарный контроль (надзор)',
            
            // Фитосанитарный на границе
            'Государственный карантинный фитосанитарный контроль (надзор) на Госгранице и транспорте.xlsx': 
                'Государственный карантинный фитосанитарный контроль (надзор) на Госгранице и транспорте',
            
            // Земельный
            'Государственный земельный контроль (надзор).xlsx': 
                'Государственный земельный контроль (надзор)'
        };
        
        // Проверяем по полному имени файла
        if (fileNameMapping[fileName]) {
            console.log('✓ Определено по имени файла:', fileNameMapping[fileName]);
            return fileNameMapping[fileName];
        }
        
        // Проверяем частичные совпадения с именами файлов
        for (const [filePattern, supervisionType] of Object.entries(fileNameMapping)) {
            const cleanPattern = filePattern.replace('.xlsx', '');
            if (fileName.includes(cleanPattern)) {
                console.log('✓ Частичное совпадение с файлом:', fileName, '→', supervisionType);
                return supervisionType;
            }
        }
        
        // Если не нашли по имени файла, пробуем определить по содержимому файла
        // Вид надзора находится в ячейке B2 (строка 1, колонка 1 в 0-based индексации)
        if (data.length > 1 && data[1] && data[1][1]) {
            const supervisionCell = String(data[1][1]).trim();
            
            // Ищем полное название среди возможных вариантов
            for (const fullName of this.sfoStructure.supervisionTypes.slice(1)) {
                if (supervisionCell.toLowerCase().includes(fullName.toLowerCase().substring(0, 30))) {
                    console.log('✓ Определено по содержимому файла:', fullName);
                    return fullName;
                }
            }
            
            // Пробуем найти по ключевым словам
            const cellLower = supervisionCell.toLowerCase();
            for (const [key, fullName] of Object.entries(this.sfoStructure.supervisionMapping)) {
                if (cellLower.includes(key)) {
                    console.log('✓ Определено по ключевому слову:', key, '→', fullName);
                    return fullName;
                }
            }
            
            console.log('⚠ Не удалось точно определить вид надзора, возвращаем как есть:', supervisionCell);
            return supervisionCell; // Возвращаем как есть, если не нашли соответствия
        }
        
        console.log('⚠ Не удалось определить вид надзора');
        return null;
    }

    normalizeIndicatorName(indicator) {
        // Нормализуем название показателя для сопоставления
        const cleanIndicator = indicator
            .replace(/<br>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        
        // Ищем точное соответствие
        for (const sfoIndicator of this.sfoStructure.indicators) {
            const normalizedSFO = sfoIndicator
                .replace(/<br>/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();
            
            if (cleanIndicator === normalizedSFO || 
                cleanIndicator.includes(normalizedSFO.substring(0, 20)) ||
                normalizedSFO.includes(cleanIndicator.substring(0, 20))) {
                return sfoIndicator;
            }
        }
        
        // Если не нашли точного соответствия, возвращаем очищенное название
        return cleanIndicator;
    }

    addFileToList(fileName, success, supervisionType = '', errorMessage = '') {
        const fileList = document.getElementById('fileList');
        const fileItem = document.createElement('div');
        fileItem.className = `file-item ${success ? 'success' : 'error'}`;
        fileItem.dataset.fileName = fileName;
        
        const fileInfo = this.reports.get(fileName) || { type: supervisionType };
        
        fileItem.innerHTML = `
            <div class="file-info-icon">
                <i class="fas fa-${success ? 'file-excel' : 'exclamation-circle'}"></i>
                <div class="file-details">
                    <strong>${fileName}</strong>
                    ${success ? `<div class="supervision-type">${fileInfo.type || supervisionType}</div>` : ''}
                    ${errorMessage ? `<div class="error-message">${errorMessage}</div>` : ''}
                </div>
            </div>
            ${success ? `
                <div class="file-actions">
                    <button class="btn-icon view-file" title="Просмотр данных">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon remove-file" title="Удалить отчет">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            ` : ''}
        `;
        
        fileList.appendChild(fileItem);
        
        if (success) {
            const viewBtn = fileItem.querySelector('.view-file');
            const removeBtn = fileItem.querySelector('.remove-file');
            
            viewBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showFileData(fileName);
            });
            
            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.removeReport(fileName);
            });
        }
    }

    showFileData(fileName) {
        const report = this.reports.get(fileName);
        if (!report) return;
        
        let content = `
            <h4>${fileName}</h4>
            <p><strong>Вид надзора:</strong> ${report.type}</p>
            <div class="file-data-table">
                <table>
                    <thead>
                        <tr>
                            <th>Показатель</th>
                            <th>2024</th>
                            <th>2025</th>
                            <th>Изменение</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        Object.entries(report.data.indicators).forEach(([indicator, values]) => {
            content += `
                <tr>
                    <td>${indicator}</td>
                    <td>${this.formatNumber(values[2024])}</td>
                    <td>${this.formatNumber(values[2025])}</td>
                    <td class="${values.diff > 0 ? 'positive' : values.diff < 0 ? 'negative' : ''}">
                        ${this.formatNumber(values.diff)}
                    </td>
                </tr>
            `;
        });
        
        content += `
                    </tbody>
                </table>
            </div>
        `;
        
        this.showModal(`Данные отчета: ${fileName}`, content);
    }

    removeReport(fileName) {
        this.reports.delete(fileName);
        this.processedFiles.delete(fileName);
        
        // Удаляем элемент из списка
        const fileItem = document.querySelector(`[data-file-name="${fileName}"]`);
        if (fileItem) {
            fileItem.remove();
        }
        
        // Пересчитываем данные
        this.processReports();
    }

    clearAllReports() {
        if (this.reports.size === 0) {
            this.showInfo('Нет загруженных отчетов для очистки');
            return;
        }
        
        if (confirm(`Вы уверены, что хотите удалить все загруженные отчеты (${this.reports.size} шт.)?`)) {
            this.reports.clear();
            this.processedFiles.clear();
            
            // Очищаем список файлов
            const fileList = document.getElementById('fileList');
            fileList.innerHTML = '';
            
            // Сбрасываем данные
            this.clearPreview();
            this.clearConsolidated();
            this.clearSummary();
            
            this.showInfo('Все отчеты успешно удалены');
        }
    }

    processReports() {
        if (this.reports.size === 0) {
            this.clearPreview();
            this.clearConsolidated();
            this.clearSummary();
            return;
        }

        // Сбрасываем данные СФО (кроме "Всего по Управлению")
        this.initializeSFOStructure();
        
        // Добавляем данные из всех отчетов
        this.reports.forEach(report => {
            this.addReportToSFO(report);
        });
        
        // Рассчитываем "Всего по Управлению"
        this.calculateTotals();
        
        // Проверяем корректность данных
        this.validateIndicators();
        
        // Обновляем превью
        this.updatePreview();
        
        // Обновляем таблицу СФО
        this.updateConsolidatedTable();
        
        // Обновляем итоги
        this.updateSummary();
        
        // Обновляем статистику
        this.updateStats();
    }

    addReportToSFO(report) {
        if (!report.type || !this.sfoStructure.supervisionTypes.includes(report.type)) {
            console.warn(`Неизвестный вид надзора: ${report.type}`);
            return;
        }
        
        Object.entries(report.data.indicators).forEach(([indicator, values]) => {
            // Находим соответствующий показатель в структуре СФО
            const sfoItem = this.consolidatedData.find(item => 
                this.normalizeIndicatorName(item.indicator) === this.normalizeIndicatorName(indicator)
            );
            
            if (sfoItem) {
                // Добавляем данные за оба года
                if (values[2024] !== null && !isNaN(values[2024])) {
                    sfoItem.data[report.type][2024] = (sfoItem.data[report.type][2024] || 0) + values[2024];
                }
                
                if (values[2025] !== null && !isNaN(values[2025])) {
                    sfoItem.data[report.type][2025] = (sfoItem.data[report.type][2025] || 0) + values[2025];
                }
            }
        });
    }

    calculateTotals() {
        this.consolidatedData.forEach(item => {
            let total2024 = 0;
            let total2025 = 0;
            
            // Суммируем значения по всем видам надзора (кроме "Всего по Управлению")
            this.sfoStructure.supervisionTypes.slice(1).forEach(supervision => {
                const val2024 = item.data[supervision][2024] || 0;
                const val2025 = item.data[supervision][2025] || 0;
                total2024 += val2024;
                total2025 += val2025;
            });
            
            // Записываем в "Всего по Управлению"
            item.data["Всего по Управлению"][2024] = total2024;
            item.data["Всего по Управлению"][2025] = total2025;
            item.data["Всего по Управлению"].diff = total2025 - total2024;
            
            // Рассчитываем разницу для каждого вида надзора
            this.sfoStructure.supervisionTypes.slice(1).forEach(supervision => {
                const val2024 = item.data[supervision][2024] || 0;
                const val2025 = item.data[supervision][2025] || 0;
                item.data[supervision].diff = val2025 - val2024;
            });
        });
    }

    validateIndicators() {
        console.log('🔍 Проверка корректности показателей...');
        
        const errors = [];
        const warnings = [];
        
        // Маппинг показателей для проверки
        const indicatorMapping = {
            // "Проведено КНМ, всего, ед" (строка 4) = сумма строк 5-9
            "Проведено КНМ, всего, ед": [
                "в т.ч.: плановые проверки, ед.",
                "в т.ч.: внеплановые проверки, ед.",
                "в т.ч.: КНМ без взаимодействия (наблюдение, выездное обследование), ед.",
                "в т. ч.: спецрежимы госконтроля (мониторинг и др.), ед.",
                "в т.ч.: иные КНМ, ед."
            ],
            
            // "Проведено профилактических мероприятий, всего, ед" (строка 10) = сумма строк 11-15
            "Проведено профилактических мероприятий, всего, ед": [
                "в т.ч.: объявлено предостережений, ед.",
                "в т.ч. проведено профвизитов, ед.",
                "в т.ч. проведено консультирований, ед.",
                "в т.ч.: информирований, ед.",
                "в т.ч.: проведено других профмероприятий, ед."
            ]
        };
        
        // Проверяем каждый вид надзора
        this.sfoStructure.supervisionTypes.forEach(supervisionType => {
            Object.entries(indicatorMapping).forEach(([mainIndicator, subIndicators]) => {
                // Находим основные показатели
                const mainItem = this.consolidatedData.find(item => 
                    item.indicator === mainIndicator
                );
                
                if (!mainItem) {
                    warnings.push(`Не найден показатель: ${mainIndicator}`);
                    return;
                }
                
                const mainValue2024 = mainItem.data[supervisionType][2024] || 0;
                const mainValue2025 = mainItem.data[supervisionType][2025] || 0;
                
                // Суммируем подпоказатели
                let sum2024 = 0;
                let sum2025 = 0;
                let missingSubIndicators = [];
                
                subIndicators.forEach(subIndicator => {
                    const subItem = this.consolidatedData.find(item => 
                        item.indicator === subIndicator
                    );
                    
                    if (subItem) {
                        sum2024 += subItem.data[supervisionType][2024] || 0;
                        sum2025 += subItem.data[supervisionType][2025] || 0;
                    } else {
                        missingSubIndicators.push(subIndicator);
                    }
                });
                
                // Проверяем расхождения
                const tolerance = 0.01; // Допустимая погрешность
                const diff2024 = Math.abs(mainValue2024 - sum2024);
                const diff2025 = Math.abs(mainValue2025 - sum2025);
                
                if (missingSubIndicators.length > 0) {
                    warnings.push(
                        `Для ${supervisionType}: отсутствуют подпоказатели: ${missingSubIndicators.join(', ')}`
                    );
                }
                
                if (diff2024 > tolerance || diff2025 > tolerance) {
                    const errorMsg = 
                        `❌ ${supervisionType}: ${mainIndicator}\n` +
                        `   2024: общее = ${mainValue2024}, сумма частей = ${sum2024} (разница: ${(mainValue2024 - sum2024).toFixed(2)})\n` +
                        `   2025: общее = ${mainValue2025}, сумма частей = ${sum2025} (разница: ${(mainValue2025 - sum2025).toFixed(2)})`;
                    
                    errors.push(errorMsg);
                }
            });
        });
        
        // Выводим результаты
        if (errors.length === 0 && warnings.length === 0) {
            console.log('✅ Все показатели корректны');
            this.showValidationResults(true, 'Все показатели корректны');
        } else {
            console.log('🔍 Результаты проверки:');
            
            if (errors.length > 0) {
                console.error('❌ Найдены ошибки:');
                errors.forEach(error => console.error(error));
            }
            
            if (warnings.length > 0) {
                console.warn('⚠ Предупреждения:');
                warnings.forEach(warning => console.warn(warning));
            }
            
            this.showValidationResults(
                errors.length === 0,
                errors.length > 0 ? 'Найдены расхождения в показателях' : 'Показатели корректны',
                [...errors, ...warnings]
            );
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors,
            warnings: warnings
        };
    }
    
    showValidationResults(isValid, title, messages = []) {
        let content = `
            <div style="padding: 20px;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <i class="fas fa-${isValid ? 'check-circle' : 'exclamation-triangle'}" 
                       style="font-size: 48px; color: ${isValid ? '#27ae60' : '#e74c3c'};"></i>
                    <h3>${title}</h3>
                </div>
        `;
        
        if (messages.length > 0) {
            content += `
                <div style="max-height: 300px; overflow-y: auto; background: #f8f9fa; padding: 15px; border-radius: 5px;">
                    <h4>Детали:</h4>
                    <ul style="list-style-type: none; padding-left: 0;">
            `;
            
            messages.forEach(msg => {
                const isError = msg.startsWith('❌');
                content += `
                    <li style="margin-bottom: 10px; padding: 10px; border-left: 4px solid ${isError ? '#e74c3c' : '#f39c12'}; 
                        background: ${isError ? '#fdeded' : '#fff4e5'};">
                        ${msg.replace(/\n/g, '<br>').replace(/    /g, '&nbsp;&nbsp;&nbsp;&nbsp;')}
                    </li>
                `;
            });
            
            content += `
                    </ul>
                </div>
            `;
        }
        
        content += `
                <div style="margin-top: 20px; text-align: center;">
                    <button id="closeValidationModal" class="btn btn-primary" style="padding: 10px 20px;">
                        Закрыть
                    </button>
                </div>
            </div>
        `;
        
        this.showModal('Проверка корректности данных', content);
        
        // Добавляем обработчик для кнопки закрытия
        setTimeout(() => {
            const closeBtn = document.getElementById('closeValidationModal');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => this.closeModal());
            }
        }, 100);
    }

    updatePreview() {
        const tbody = document.getElementById('previewData');
        tbody.innerHTML = '';
        
        let rowCount = 0;
        this.reports.forEach(report => {
            Object.entries(report.data.indicators).forEach(([indicator, values]) => {
                if (rowCount < 100) { // Ограничиваем показ 100 строками для производительности
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${report.fileName}</td>
                        <td>${report.type}</td>
                        <td>${indicator}</td>
                        <td>${this.formatNumber(values[2024])}</td>
                        <td>${this.formatNumber(values[2025])}</td>
                        <td class="${values.diff > 0 ? 'positive' : values.diff < 0 ? 'negative' : ''}">
                            ${this.formatNumber(values.diff)}
                        </td>
                    `;
                    tbody.appendChild(row);
                    rowCount++;
                }
            });
        });
        
        if (rowCount >= 100) {
            const infoRow = document.createElement('tr');
            infoRow.innerHTML = `
                <td colspan="6" style="text-align: center; color: #7f8c8d; font-style: italic;">
                    Показаны первые 100 записей. Всего записей: ${this.getTotalIndicatorCount()}
                </td>
            `;
            tbody.appendChild(infoRow);
        }
    }

    getTotalIndicatorCount() {
        let count = 0;
        this.reports.forEach(report => {
            count += Object.keys(report.data.indicators).length;
        });
        return count;
    }

    clearPreview() {
        document.getElementById('previewData').innerHTML = '';
    }

    updateConsolidatedTable() {
        const tbody = document.getElementById('consolidatedData');
        tbody.innerHTML = '';
        
        // Создаем заголовок таблицы
        const headerRow = document.createElement('tr');
        headerRow.innerHTML = `
            <th rowspan="2">Показатели</th>
            ${this.sfoStructure.supervisionTypes.map(type => 
                `<th colspan="3">${this.shortenSupervisionName(type)}</th>`
            ).join('')}
        `;
        tbody.appendChild(headerRow);
        
        // Заголовок с годами
        const yearHeaderRow = document.createElement('tr');
        yearHeaderRow.innerHTML = this.sfoStructure.supervisionTypes.map(() => 
            `<th>2024</th><th>2025</th><th>+/-</th>`
        ).join('');
        tbody.appendChild(yearHeaderRow);
        
        // Данные по показателям
        this.consolidatedData.forEach(item => {
            const row = document.createElement('tr');
            const cells = this.sfoStructure.supervisionTypes.map(supervision => {
                const data = item.data[supervision];
                const value2024 = data[2024] !== null ? this.formatNumber(data[2024]) : '';
                const value2025 = data[2025] !== null ? this.formatNumber(data[2025]) : '';
                const diff = data.diff !== null ? this.formatNumber(data.diff) : '';
                
                return `
                    <td class="numeric">${value2024}</td>
                    <td class="numeric">${value2025}</td>
                    <td class="numeric ${this.getDiffClass(data.diff)}">${diff}</td>
                `;
            }).join('');
            
            row.innerHTML = `<td>${item.indicator}</td>${cells}`;
            tbody.appendChild(row);
        });
    }

    shortenSupervisionName(name) {
        const shortNames = {
            "Государственный ветеринарный контроль (надзор)": "Ветконтроль",
            "Государственный контроль (надзор) в области обращения с животными": "Контроль животных",
            "Государственный контроль (надзор) в сфере обращения лекарственных средств": "Контроль ЛС",
            "Государственный контроль (надзор) на Госгранице и транспорте": "Контроль на границе",
            "Государственный карантинный фитосанитарный контроль (надзор)": "Фитосанитарный",
            "Государственный карантинный фитосанитарный контроль (надзор) на Госгранице и транспорте": "Фитосанитарный на границе",
            "Государственный контроль (надзор) в области семеноводства в отношении семян сельскохозяйственных растений": "Семеноводство",
            "Государственный контроль (надзор) в области обеспечения качества и безопасности зерна и продуктов переработки зерна": "Контроль зерна",
            "Государственный контроль (надзор) в области безопасного обращения с пестицидами и агрохимикатами": "Пестициды",
            "Государственный земельный контроль (надзор)": "Земельный"
        };
        
        return shortNames[name] || name.substring(0, 15) + '...';
    }

    getDiffClass(diff) {
        if (diff > 0) return 'positive';
        if (diff < 0) return 'negative';
        return '';
    }

    clearConsolidated() {
        document.getElementById('consolidatedData').innerHTML = '';
    }

    updateSummary() {
        this.calculateSummaryData();
        this.updateSummaryStats();
        this.updateChart();
    }

    calculateSummaryData() {
        this.summaryData = {
            totalReports: this.reports.size,
            totalIndicators: this.consolidatedData.length,
            bySupervision: {},
            totalValues: {
                2024: 0,
                2025: 0
            }
        };
        
        // Считаем итоги по видам надзора
        this.sfoStructure.supervisionTypes.slice(1).forEach(supervision => {
            let sum2024 = 0;
            let sum2025 = 0;
            
            this.consolidatedData.forEach(item => {
                const val2024 = item.data[supervision][2024] || 0;
                const val2025 = item.data[supervision][2025] || 0;
                sum2024 += val2024;
                sum2025 += val2025;
            });
            
            this.summaryData.bySupervision[supervision] = {
                2024: sum2024,
                2025: sum2025,
                diff: sum2025 - sum2024
            };
            
            this.summaryData.totalValues[2024] += sum2024;
            this.summaryData.totalValues[2025] += sum2025;
        });
    }

    updateSummaryStats() {
        document.getElementById('reportsCount').textContent = this.summaryData.totalReports;
        document.getElementById('indicatorsCount').textContent = this.summaryData.totalIndicators;
        
        // Общее значение за текущий год
        const currentYear = new Date().getFullYear();
        const displayYear = currentYear === 2024 ? 2024 : 2025;
        document.getElementById('totalValue').textContent = 
            this.formatNumber(this.summaryData.totalValues[displayYear]);
    }

    updateChart() {
        const ctx = document.getElementById('summaryChart').getContext('2d');
        
        if (this.chart) {
            this.chart.destroy();
        }
        
        const supervisions = Array.from(this.reports.values()).map(r => r.type);
        const uniqueSupervisions = [...new Set(supervisions)];
        
        if (uniqueSupervisions.length === 0) {
            return;
        }
        
        // Группируем данные по виду надзора
        const dataBySupervision = {};
        uniqueSupervisions.forEach(supervision => {
            dataBySupervision[supervision] = { 2024: 0, 2025: 0 };
        });
        
        this.reports.forEach(report => {
            const supervision = report.type;
            Object.values(report.data.indicators).forEach(values => {
                dataBySupervision[supervision][2024] += values[2024] || 0;
                dataBySupervision[supervision][2025] += values[2025] || 0;
            });
        });
        
        const labels = uniqueSupervisions.map(name => this.shortenSupervisionName(name));
        const data2024 = uniqueSupervisions.map(name => dataBySupervision[name][2024]);
        const data2025 = uniqueSupervisions.map(name => dataBySupervision[name][2025]);
        
        this.chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: '2024',
                        data: data2024,
                        backgroundColor: 'rgba(54, 162, 235, 0.7)',
                        borderColor: 'rgb(54, 162, 235)',
                        borderWidth: 1
                    },
                    {
                        label: '2025',
                        data: data2025,
                        backgroundColor: 'rgba(255, 99, 132, 0.7)',
                        borderColor: 'rgb(255, 99, 132)',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: true,
                        text: 'Распределение показателей по загруженным отчетам'
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Вид надзора'
                        }
                    },
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Сумма показателей'
                        }
                    }
                }
            }
        });
    }

    clearSummary() {
        document.getElementById('reportsCount').textContent = '0';
        document.getElementById('indicatorsCount').textContent = '0';
        document.getElementById('totalValue').textContent = '0';
        
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }
    }

    updateStats() {
        // Обновляем количество загруженных отчетов в списке
        const fileCount = document.querySelectorAll('.file-item.success').length;
        const fileInfo = document.querySelector('.file-info');
        if (fileInfo) {
            fileInfo.textContent = `Загружено отчетов: ${fileCount}`;
        }
    }

    parseNumber(value) {
        if (value === null || value === undefined || value === '') return null;
        if (typeof value === 'number') return value;
        
        // Пробуем разные форматы чисел
        const str = String(value).trim();
        
        // Убираем пробелы в качестве разделителей тысяч
        const cleaned = str.replace(/\s/g, '');
        
        // Заменяем запятую на точку для десятичных чисел
        const normalized = cleaned.replace(',', '.');
        
        const num = parseFloat(normalized);
        return isNaN(num) ? null : num;
    }

    formatNumber(value) {
        if (value === null || value === undefined) return '-';
        if (typeof value !== 'number') return value;
        
        // Форматируем с разделителями тысяч
        return value.toLocaleString('ru-RU', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        });
    }

    switchTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            }
        });
        
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
            if (content.id === `${tabName}Tab`) {
                content.classList.add('active');
            }
        });
    }

    exportSFO() {
        // Проверяем корректность данных перед экспортом
        const validation = this.validateIndicators();
        
        if (!validation.isValid) {
            const shouldContinue = confirm(
                '⚠ Найдены расхождения в показателях!\n\n' +
                'Всего ошибок: ' + validation.errors.length + '\n' +
                'Предупреждений: ' + validation.warnings.length + '\n\n' +
                'Продолжить экспорт несмотря на ошибки?\n\n' +
                '• OK - экспортировать с ошибками\n' +
                '• Отмена - остаться для исправления'
            );
            
            if (!shouldContinue) {
                return; // Отмена экспорта
            }
        }
        
        if (this.reports.size === 0) {
            this.showError('Нет данных для экспорта. Загрузите отчеты надзора.');
            return;
        }
        
        // Создаем структуру для Excel в точности как в шаблоне
        const wsData = this.createSFOExcelData();
        
        // Создаем Excel файл
        const ws = XLSX.utils.aoa_to_sheet(wsData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Форма СФО');
        
        // Настраиваем ширину колонок
        const maxCols = Math.max(...wsData.map(row => row.length));
        const colWidths = Array(maxCols).fill().map((_, i) => ({ wch: i === 0 ? 60 : 15 }));
        ws['!cols'] = colWidths;
        
        // Добавляем объединение ячеек
        const merges = [
            // Заголовок формы (строка 0)
            { s: { r: 0, c: 0 }, e: { r: 0, c: maxCols - 1 } },
            // Названия надзоров (строка 1)
            ...this.sfoStructure.supervisionTypes.map((_, i) => ({
                s: { r: 1, c: 1 + i * 3 },
                e: { r: 1, c: 3 + i * 3 }
            }))
        ];
        ws['!merges'] = merges;
        
        XLSX.writeFile(wb, `Форма_отчета_СФО_${new Date().toISOString().slice(0,10)}.xlsx`);
        
        this.showSuccess('Форма СФО успешно экспортирована!');
    }

    createSFOExcelData() {
        const wsData = [];
        
        // Заголовок формы (строка 1 в Excel)
        wsData.push(['Информация о результатах контрольно-надзорной и профилактической деятельности']);
        
        // Названия колонок (строка 2)
        const headers = ['Показатели'];
        this.sfoStructure.supervisionTypes.forEach(supervision => {
            headers.push(supervision, '', '');
        });
        wsData.push(headers);
        
        // Годы (строка 3)
        const years = [''];
        this.sfoStructure.supervisionTypes.forEach(() => {
            years.push('2024', '2025', '+/-');
        });
        wsData.push(years);
        
        // Данные по показателям
        this.consolidatedData.forEach(item => {
            const row = [item.indicator];
            
            this.sfoStructure.supervisionTypes.forEach(supervision => {
                const data = item.data[supervision];
                row.push(
                    data[2024] !== null && data[2024] !== '' ? data[2024] : '',
                    data[2025] !== null && data[2025] !== '' ? data[2025] : '',
                    data.diff !== null && data.diff !== '' ? data.diff : ''
                );
            });
            
            wsData.push(row);
        });
        
        return wsData;
    }

    exportSummary() {
        const wsData = [
            ['Сводный отчет "Всего по управлению"'],
            ['Дата формирования:', new Date().toLocaleDateString('ru-RU')],
            ['Всего отчетов:', this.reports.size],
            ['Всего показателей:', this.consolidatedData.length],
            ['Период отчетности:', '2024-2025'],
            [],
            ['Вид надзора', '2024', '2025', 'Изменение (+/-)', 'Доля в общем итоге, %']
        ];
        
        // Рассчитываем общие итоги
        const total2024 = this.summaryData.totalValues[2024];
        const total2025 = this.summaryData.totalValues[2025];
        
        Object.entries(this.summaryData.bySupervision).forEach(([supervision, data]) => {
            const percentage2025 = total2025 > 0 ? (data[2025] / total2025 * 100).toFixed(2) : 0;
            wsData.push([
                this.shortenSupervisionName(supervision),
                data[2024],
                data[2025],
                data.diff,
                percentage2025
            ]);
        });
        
        // Итоговая строка
        wsData.push([
            'ИТОГО',
            total2024,
            total2025,
            total2025 - total2024,
            '100.00%'
        ]);
        
        this.exportToExcel(wsData, 'Сводный_отчет_Всего_по_управлению');
        this.showSuccess('Сводный отчет успешно экспортирован!');
    }

    exportJSON() {
        const exportData = {
            metadata: {
                exportDate: new Date().toISOString(),
                reportsCount: this.reports.size,
                indicatorsCount: this.consolidatedData.length,
                system: 'Система обработки отчетов надзора'
            },
            reports: Array.from(this.reports.values()).map(report => ({
                fileName: report.fileName,
                supervisionType: report.type,
                indicatorsCount: Object.keys(report.data.indicators).length
            })),
            sfoData: this.consolidatedData.map(item => ({
                indicator: item.indicator,
                data: item.data
            })),
            summary: this.summaryData
        };
        
        const jsonStr = JSON.stringify(exportData, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        this.downloadFile(blob, `данные_отчетов_${new Date().toISOString().slice(0,10)}.json`);
        
        this.showSuccess('Данные успешно экспортированы в JSON!');
    }

    exportToExcel(data, filename) {
        const ws = XLSX.utils.aoa_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Отчет');
        
        // Настраиваем стили для итоговой строки
        if (data.length > 7) {
            const lastRow = data.length - 1;
            for (let i = 0; i < data[lastRow].length; i++) {
                const cellAddress = XLSX.utils.encode_cell({ r: lastRow, c: i });
                if (!ws[cellAddress]) continue;
                ws[cellAddress].s = {
                    font: { bold: true, color: { rgb: "FFFFFF" } },
                    fill: { fgColor: { rgb: "2E86C1" } }
                };
            }
        }
        
        XLSX.writeFile(wb, `${filename}_${new Date().toISOString().slice(0,10)}.xlsx`);
    }

    downloadFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    downloadReportTemplate() {
        const templateData = [
            ['ОТЧЕТ НАДЗОРА'],
            ['', 'Вид надзора: [укажите вид надзора]'],
            ['Показатели', '', '', ''],
            ['', '2024', '2025', '+/-'],
            ...this.sfoStructure.indicators.map(indicator => [indicator, '', '', ''])
        ];
        
        this.exportToExcel(templateData, 'Шаблон_отчета_надзора');
        this.showInfo('Шаблон отчета надзора скачан. Заполните вид надзора и значения показателей.');
    }

    downloadSFOTemplate() {
        // Создаем точную копию формы СФО
        const templateData = this.createSFOTemplateData();
        this.exportToExcel(templateData, 'Шаблон_формы_отчета_СФО');
        this.showInfo('Шаблон формы СФО скачан. Используйте для ручного заполнения или проверки данных.');
    }

    createSFOTemplateData() {
        const wsData = [
            ['Информация о результатах контрольно-надзорной и профилактической деятельности'],
            [
                'Показатели',
                'Всего по Управлению', '', '',
                'Государственный ветеринарный контроль (надзор)', '', '',
                'Государственный контроль (надзор) в области обращения с животными', '', '',
                'Государственный контроль (надзор) в сфере обращения лекарственных средств', '', '',
                'Государственный контроль (надзор) на Госгранице и транспорте', '', '',
                'Государственный карантинный фитосанитарный контроль (надзор)', '', '',
                'Государственный карантинный фитосанитарный контроль (надзор) на Госгранице и транспорте', '', '',
                'Государственный контроль (надзор) в области семеноводства в отношении семян сельскохозяйственных растений', '', '',
                'Государственный контроль (надзор) в области обеспечения качества и безопасности зерна и продуктов переработки зерна', '', '',
                'Государственный контроль (надзор) в области безопасного обращения с пестицидами и агрохимикатами', '', '',
                'Государственный земельный контроль (надзор)', '', ''
            ],
            [
                '',
                '2024', '2025', '+/-',
                '2024', '2025', '+/-',
                '2024', '2025', '+/-',
                '2024', '2025', '+/-',
                '2024', '2025', '+/-',
                '2024', '2025', '+/-',
                '2024', '2025', '+/-',
                '2024', '2025', '+/-',
                '2024', '2025', '+/-',
                '2024', '2025', '+/-',
                '2024', '2025', '+/-'
            ]
        ];
        
        // Добавляем показатели
        this.sfoStructure.indicators.forEach(indicator => {
            const row = [indicator];
            // 11 видов надзора × 3 колонки
            for (let i = 0; i < 33; i++) {
                row.push('');
            }
            wsData.push(row);
        });
        
        return wsData;
    }

    // Вспомогательные методы для уведомлений
    showError(message) {
        this.showModal('Ошибка', `
            <div style="color: #e74c3c; padding: 20px; text-align: center;">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; margin-bottom: 20px;"></i>
                <p style="font-size: 1.1em;">${message}</p>
            </div>
        `);
    }

    showWarning(message) {
        this.showModal('Предупреждение', `
            <div style="color: #f39c12; padding: 20px; text-align: center;">
                <i class="fas fa-exclamation-circle" style="font-size: 48px; margin-bottom: 20px;"></i>
                <p style="font-size: 1.1em;">${message}</p>
            </div>
        `);
    }

    showInfo(message) {
        this.showModal('Информация', `
            <div style="color: #3498db; padding: 20px; text-align: center;">
                <i class="fas fa-info-circle" style="font-size: 48px; margin-bottom: 20px;"></i>
                <p style="font-size: 1.1em;">${message}</p>
            </div>
        `);
    }

    showSuccess(message) {
        this.showModal('Успешно', `
            <div style="color: #27ae60; padding: 20px; text-align: center;">
                <i class="fas fa-check-circle" style="font-size: 48px; margin-bottom: 20px;"></i>
                <p style="font-size: 1.1em;">${message}</p>
            </div>
        `);
    }

    showModal(title, content) {
        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalBody').innerHTML = content;
        document.getElementById('infoModal').style.display = 'block';
    }

    closeModal() {
        document.getElementById('infoModal').style.display = 'none';
    }
}

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    const app = new ReportProcessor();
});