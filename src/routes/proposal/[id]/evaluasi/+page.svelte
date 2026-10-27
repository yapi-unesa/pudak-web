<script>
	import { page } from '$app/stores';
	import { db, dbActions, formatProposalId } from '$lib/db.svelte.js';
	import { goto } from '$app/navigation';
	import UploadDokumen from '$lib/components/UploadDokumen.svelte';
	import {
		AlignmentType,
		BorderStyle,
		Document,
		Packer,
		Paragraph,
		Table,
		TableCell,
		TableRow,
		TextRun,
		WidthType
	} from 'docx';
	import {
		ArrowLeft,
		Calendar,
		ChevronLeft,
		ChevronRight,
		X,
		Check,
		CheckCircle,
		CheckSquare,
		Download,
		FileText,
		MapPin,
		Plus,
		Printer,
		Save,
		Sparkles,
		Trash2,
		UploadCloud
	} from 'lucide-svelte';

	let proposalId = $derived(($page.params.id ?? '').replace(/^(.+-\d{4})-(.+)$/, '$1/$2'));
	const proposal = $derived(db.proposals.find((item) => item.id === proposalId || formatProposalId(item.id) === formatProposalId(proposalId)));
	// Detect proposal type: from DB first, fallback to URL path segment
	const urlPath = $derived($page.url.pathname);
	const proposalTypeFromUrl = $derived(
		urlPath.includes('/evaluasi/sarana-prasarana')
			? 'Sarana Prasarana'
			: urlPath.includes('/evaluasi/kunjungan-industri')
				? 'Kunjungan Industri'
				: 'Bantuan Dana / Sponsorship'
	);
	const proposalType = $derived(proposal?.proposal_type || proposalTypeFromUrl);
	const isSponsorship = $derived(proposalType === 'Bantuan Dana / Sponsorship');
	const hasEvaluationForm = $derived(isSponsorship || proposalType === 'Sarana Prasarana');
	const isFullyApproved = $derived(
		(isSponsorship && currentStage >= 3.6) ||
			(!isSponsorship && currentStage >= 3.6) ||
			currentStage >= 4
	);
	const activityOptions = $derived(
		proposalType === 'Sarana Prasarana'
			? ['Mess', 'Konsumsi', 'Fasilitas Olahraga', 'Bus']
			: [
					'Lingkungan',
					'Keagamaan',
					'Olahraga',
					'Pendidikan',
					'Peringatan Hari Besar Nasional',
					'Kebudayaan',
					'Lainnya'
				]
	);
	const regionOptions = [
		'Ring I',
		'Ring II',
		'Ring III',
		'Ring IV',
		'Luar Gresik',
		'Instalasi Pabrik'
	];
	const institutionOptions = [
		'Desa / Kelurahan',
		'LPMK / BPD',
		'Karang Taruna',
		'Institusi Pendidikan',
		'Instansi Pemerintah',
		'Lembaga Keagamaan',
		'RT/RW',
		'Komunitas / Lembaga Lainnya'
	];
	const defaultActivity = $derived(proposalType === 'Sarana Prasarana' ? 'Mess' : 'Lingkungan');
	let currentStage = $state(1);
	let printMode = $state('');
	let showUploadForm = $state(false);
	let selectedRegion = $state('Ring I');
	let selectedInstitution = $state('Komunitas / Lembaga Lainnya');
	let selectedActivity = $state('');
	// The effective activity â€” uses selectedActivity if set, otherwise falls back to saved or default
	const effectiveActivity = $derived(
		selectedActivity || proposal?.justification_activity || defaultActivity
	);
	const isSportsFacility = $derived(
		proposalType === 'Sarana Prasarana' && effectiveActivity === 'Fasilitas Olahraga'
	);
	const isActivitySupport = $derived(
		proposalType === 'Sarana Prasarana' && ['Mess', 'Konsumsi', 'Bus'].includes(effectiveActivity)
	);
	const usesSponsorshipEvaluationFields = $derived(isSponsorship);
	let budgetAccountCode = $state('');
	let fieldOfficer = $state('');
	let maximumProposalValue = $state('');
	let evaluationResult = $state('Dibantu');
	let approvedValue = $state('');
	let evaluatorNotes = $state('');
	let activityDate = $state('');
	// Interactive Multi-Date & Range Picker State for Tanggal Kegiatan
	let showDatePickerModal = $state(false);
	let pickerMode = $state('multiple'); // 'multiple' | 'range' | 'single'
	let pickerMonth = $state(new Date().getMonth());
	let pickerYear = $state(new Date().getFullYear());
	let selectedDates = $state([]); // array of 'YYYY-MM-DD'
	let rangeStart = $state(null); // 'YYYY-MM-DD'
	let rangeEnd = $state(null); // 'YYYY-MM-DD'

	const ID_MONTH_NAMES = [
		'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
		'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
	];
	const ID_MONTH_SHORT = [
		'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
		'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'
	];
	const ID_DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

	function prevPickerMonth() {
		if (pickerMonth === 0) {
			pickerMonth = 11;
			pickerYear -= 1;
		} else {
			pickerMonth -= 1;
		}
	}

	function nextPickerMonth() {
		if (pickerMonth === 11) {
			pickerMonth = 0;
			pickerYear += 1;
		} else {
			pickerMonth += 1;
		}
	}

	function handleDateCellClick(dateStr) {
		if (pickerMode === 'single') {
			selectedDates = [dateStr];
			rangeStart = null;
			rangeEnd = null;
			applyFormattedDates();
		} else if (pickerMode === 'multiple') {
			if (selectedDates.includes(dateStr)) {
				selectedDates = selectedDates.filter(d => d !== dateStr);
			} else {
				selectedDates = [...selectedDates, dateStr].sort();
			}
			applyFormattedDates();
		} else if (pickerMode === 'range') {
			if (!rangeStart || (rangeStart && rangeEnd)) {
				rangeStart = dateStr;
				rangeEnd = null;
				applyFormattedDates();
			} else if (rangeStart && !rangeEnd) {
				if (new Date(dateStr) < new Date(rangeStart)) {
					rangeEnd = rangeStart;
					rangeStart = dateStr;
				} else {
					rangeEnd = dateStr;
				}
				applyFormattedDates();
			}
		}
	}

	function applyFormattedDates() {
		if (pickerMode === 'single') {
			if (selectedDates.length === 1) {
				const d = new Date(selectedDates[0] + 'T00:00:00');
				activityDate = `${d.getDate()} ${ID_MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`;
				activityDay = ID_DAY_NAMES[d.getDay()];
			}
		} else if (pickerMode === 'multiple') {
			if (selectedDates.length === 0) {
				activityDate = '';
				return;
			}
			const sorted = [...selectedDates].sort((a,b) => new Date(a) - new Date(b));
			const datesObj = sorted.map(s => new Date(s + 'T00:00:00'));
			
			const dayNames = [...new Set(datesObj.map(d => ID_DAY_NAMES[d.getDay()]))].join(', ');
			activityDay = dayNames;

			const firstD = datesObj[0];
			const allSameMonthYear = datesObj.every(d => d.getMonth() === firstD.getMonth() && d.getFullYear() === firstD.getFullYear());
			
			if (allSameMonthYear) {
				const daysList = datesObj.map(d => d.getDate()).join(', ');
				activityDate = `${daysList} ${ID_MONTH_SHORT[firstD.getMonth()]} ${firstD.getFullYear()}`;
			} else {
				activityDate = datesObj.map(d => `${d.getDate()} ${ID_MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`).join(', ');
			}
		} else if (pickerMode === 'range') {
			if (!rangeStart) return;
			const startD = new Date(rangeStart + 'T00:00:00');
			if (!rangeEnd || rangeStart === rangeEnd) {
				activityDate = `${startD.getDate()} ${ID_MONTH_SHORT[startD.getMonth()]} ${startD.getFullYear()}`;
				activityDay = ID_DAY_NAMES[startD.getDay()];
			} else {
				const endD = new Date(rangeEnd + 'T00:00:00');
				activityDay = `${ID_DAY_NAMES[startD.getDay()]} - ${ID_DAY_NAMES[endD.getDay()]}`;
				if (startD.getMonth() === endD.getMonth() && startD.getFullYear() === endD.getFullYear()) {
					activityDate = `${startD.getDate()} - ${endD.getDate()} ${ID_MONTH_SHORT[startD.getMonth()]} ${startD.getFullYear()}`;
				} else if (startD.getFullYear() === endD.getFullYear()) {
					activityDate = `${startD.getDate()} ${ID_MONTH_SHORT[startD.getMonth()]} - ${endD.getDate()} ${ID_MONTH_SHORT[endD.getMonth()]} ${startD.getFullYear()}`;
				} else {
					activityDate = `${startD.getDate()} ${ID_MONTH_SHORT[startD.getMonth()]} ${startD.getFullYear()} - ${endD.getDate()} ${ID_MONTH_SHORT[endD.getMonth()]} ${endD.getFullYear()}`;
				}
			}
		}
	}

	const pickerCells = $derived.by(() => {
		const year = pickerYear;
		const month = pickerMonth;
		const firstDay = new Date(year, month, 1).getDay(); // 0 is Sun
		const daysInMonth = new Date(year, month + 1, 0).getDate();
		const daysInPrev = new Date(year, month, 0).getDate();
		
		const offset = firstDay === 0 ? 6 : firstDay - 1; // Mon is 0
		const cells = [];
		
		for (let i = offset - 1; i >= 0; i--) {
			const d = daysInPrev - i;
			const prevM = month === 0 ? 11 : month - 1;
			const prevY = month === 0 ? year - 1 : year;
			const str = `${prevY}-${String(prevM + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
			cells.push({ day: d, isCurrentMonth: false, dateStr: str });
		}
		
		for (let i = 1; i <= daysInMonth; i++) {
			const str = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
			cells.push({ day: i, isCurrentMonth: true, dateStr: str });
		}
		
		const remaining = (7 - (cells.length % 7)) % 7;
		for (let i = 1; i <= remaining; i++) {
			const nextM = month === 11 ? 0 : month + 1;
			const nextY = month === 11 ? year + 1 : year;
			const str = `${nextY}-${String(nextM + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
			cells.push({ day: i, isCurrentMonth: false, dateStr: str });
		}
		return cells;
	});
	let activityTime = $state('');
	let activityEventName = $state('');
	let activityLocation = $state('');
	let activityDay = $state('');
	let guestCount = $state('');
	let assistanceItems = $state([{ type: '', quantity: '', notes: '' }]);
	let forwardedUnit = $state('');
	let evaluationFileName = $state('');
	let workflowDecision = $state('Evaluasi');
	const canSetApprovedValue = $derived(evaluationResult === 'Dibantu');
	let village = $state('');
	let district = $state('');
	let regency = $state('');
	let province = $state('');
	let evaluationDate = $state(new Date().toISOString().split('T')[0]);
	let letterDate = $state('');
	let sponsorshipCompensation = $state('');
	let evaluationNumber = $state('');
	let usulDana = $state(true);
	let nominalDana = $state('');
	let usulMaterial = $state(false);
	let nominalMaterial = $state('-');
	let usulSponsorship = $state(false);
	let nominalSponsorship = $state('-');
	let documentRegion = $state('Ring I');
	let documentInstitution = $state('Komunitas/ Lembaga Lainnya');
	let documentActivity = $state('Keagamaan');
	let documentFieldsTouched = $state(false);
	let disposition = $state('');
	let evaluatorDate = $state('');
	let inspectorDate = $state('');
	let evaluatorName = $state('');
	let evaluatorTitle = $state('');
	let inspectorName = $state('');
	let inspectorTitle = $state('');
	let memoIzin = $state('');
	let transactionDate = $state('');
	let saveMessage = $state('');
	let lastLoadedProposalId = $state('');

	/** @param {number|string} value */
	function formatNumber(value) {
		if (String(value).trim() === '-') return '-';
		const digitsOnly = String(value).replace(/\D/g, '');
		return digitsOnly
			? new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(digitsOnly))
			: '';
	}

	/** @param {Event} event */
	function handleMaximumValueInput(event) {
		const input = /** @type {HTMLInputElement} */ (event.currentTarget);
		maximumProposalValue = formatNumber(input.value);
	}

	/** @param {string} address */
	function parseApplicantAddress(address) {
		const segments = address
			.split(',')
			.map((segment) => segment.trim())
			.filter(Boolean);
		/** @param {RegExp} pattern */
		const findPart = (pattern) => {
			const match = address.match(pattern);
			return match ? match[1].trim() : '';
		};

		return {
			village: findPart(/(?:Desa|Kelurahan)\s+([^,]+)/i),
			district: findPart(/Kec(?:amatan)?\.?\s+([^,]+)/i),
			regency: findPart(/(?:Kab(?:upaten)?\.?|Kota)\s+([^,]+)/i),
			province: segments.length > 1 ? segments[segments.length - 1].replace(/\s+\d{5}$/, '') : ''
		};
	}

	const sponsorshipStages = [
		{ number: 1, title: 'Verifikasi & Evaluasi', subtitle: 'Tahap pemeriksaan awal & penilaian' },
		{ number: 3, title: 'Penyaluran', subtitle: 'Siap diproses' },
		{ number: 4, title: 'Review Surat', subtitle: 'Pengecekan akhir dokumen' },
		{ number: 5, title: 'Upload Dokumen', subtitle: 'Kelengkapan berkas' },
		{ number: 6, title: 'History & Arsip', subtitle: 'Riwayat proposal' }
	];
	const otherProposalStages = sponsorshipStages.map((stage) => ({
		...stage,
		subtitle: 'Template tahap akan disesuaikan dengan jenis proposal'
	}));
	const stages = $derived(isSponsorship ? sponsorshipStages : otherProposalStages);

	function formatEvaluationNumber(num) {
		if (!num) return '';
		return String(num).replace(/^([LK])(\d+)/, '$1.$2');
	}

	function createEvaluationNumber() {
		return `${formatProposalId(proposalId)}/B/HM.05.01/KL/UPB/2026`;
	}

	$effect(() => {
		// Auto-sync document values when stage 1 variables change,
		// but don't read the document variables here so they can be changed manually in Stage 3 without looping.
		const mappedInstitution = selectedInstitution || '';
		const mappedActivity = selectedActivity || '';

		if (!documentFieldsTouched) {
			documentRegion = selectedRegion || 'Ring I';
			documentInstitution = mappedInstitution;
			documentActivity = mappedActivity;
		}
	});

	$effect(() => {
		if (proposal && lastLoadedProposalId !== proposalId) {
			const addressParts = parseApplicantAddress(proposal.applicant_address || '');
			currentStage = proposal.current_stage || 1;
			if (proposal.justification_region && regionOptions.includes(proposal.justification_region)) {
				selectedRegion = proposal.justification_region;
			} else if (proposal.region && regionOptions.includes(proposal.region)) {
				selectedRegion = proposal.region;
			} else if (proposal.region && (proposal.region.toLowerCase().includes('luar') || !proposal.region.toLowerCase().includes('ring'))) {
				selectedRegion = 'Luar Gresik';
			} else {
				selectedRegion = 'Ring I';
			}

			if (proposal.justification_institution && institutionOptions.includes(proposal.justification_institution)) {
				selectedInstitution = proposal.justification_institution;
			} else if (proposal.category) {
				const found = institutionOptions.find(opt => opt.toLowerCase().includes(proposal.category.toLowerCase()) || proposal.category.toLowerCase().includes(opt.toLowerCase()));
				selectedInstitution = found || 'Komunitas / Lembaga Lainnya';
			} else {
				selectedInstitution = 'Komunitas / Lembaga Lainnya';
			}

			if (proposal.justification_activity && activityOptions.includes(proposal.justification_activity)) {
				selectedActivity = proposal.justification_activity;
			} else {
				selectedActivity = defaultActivity;
			}
			budgetAccountCode = proposal.budget_account_code || '';
			fieldOfficer = proposal.field_officer || '';
			maximumProposalValue = proposal.maximum_proposal_value
				? formatNumber(proposal.maximum_proposal_value)
				: '';
			evaluationResult = proposal.evaluation_result || 'Dibantu';
			approvedValue = proposal.approved_value ? formatNumber(proposal.approved_value) : '';
			evaluatorNotes = proposal.evaluator_notes || '';
			activityDate = proposal.activity_date || '';
			activityTime = proposal.activity_time || '';
			activityEventName = proposal.activity_event_name || proposal.description || '';
			activityLocation = proposal.activity_location || '';
			activityDay = proposal.activity_day || '';
			guestCount = proposal.guest_count || '';
			assistanceItems =
				Array.isArray(proposal.assistance_items) && proposal.assistance_items.length
					? proposal.assistance_items
					: [{ type: '', quantity: '', notes: '' }];
			forwardedUnit = proposal.forwarded_unit || '';
			evaluationFileName =
				db.documents.find(
					(document) =>
						document.linked_type === 'Proposal' &&
						document.linked_id === proposalId &&
						document.document_type === 'Evaluasi Fasilitas Olahraga'
				)?.file_name || '';
			workflowDecision = proposal.workflow_decision || 'Evaluasi';
			village = addressParts.village || proposal.village || '';
			district = addressParts.district || proposal.district || '';
			regency = addressParts.regency || proposal.regency || '';
			province = addressParts.province || proposal.province || '';
			evaluationDate = proposal.evaluation_date || new Date().toISOString().split('T')[0];
			letterDate = proposal.letter_date || proposal.date_received || '';
			sponsorshipCompensation = proposal.sponsorship_compensation || '';
			evaluationNumber = proposal.evaluation_number ? formatEvaluationNumber(proposal.evaluation_number) : createEvaluationNumber();
			usulDana = proposal.usul_dana ?? proposalType === 'Bantuan Dana / Sponsorship';
			nominalDana =
				proposal.nominal_dana && proposal.nominal_dana !== '-'
					? proposal.nominal_dana
					: formatNumber(proposal.approved_value || proposal.proposed_value || 0);
			usulMaterial = proposal.usul_material ?? false;
			nominalMaterial = proposal.nominal_material || '-';
			usulSponsorship = proposal.usul_sponsorship ?? false;
			nominalSponsorship = proposal.nominal_sponsorship || '-';
			disposition = proposal.disposition || evaluationResult || '';
			evaluatorDate = proposal.evaluator_date || evaluationDate;
			inspectorDate = proposal.inspector_date || evaluationDate;
			evaluatorName = proposal.evaluator_name || fieldOfficer || '';
			evaluatorTitle = proposal.evaluator_title || '';
			inspectorName = proposal.inspector_name || '';
			inspectorTitle = proposal.inspector_title || '';
			memoIzin = proposal.memo_izin || '';
			transactionDate = proposal.transaction_date || '';

			// Initialize document fields with DB values if they exist, or fallback to auto-sync values
			if (proposal.document_region) {
				documentRegion = proposal.document_region;
				if (proposal.document_region !== selectedRegion) documentFieldsTouched = true;
			} else {
				documentRegion = selectedRegion || 'Ring I';
			}

			if (proposal.document_institution) {
				documentInstitution = proposal.document_institution;
				if (proposal.document_institution !== selectedInstitution) documentFieldsTouched = true;
			} else {
				documentInstitution = selectedInstitution || '';
			}

			if (proposal.document_activity) {
				documentActivity = proposal.document_activity;
				if (proposal.document_activity !== selectedActivity) documentFieldsTouched = true;
			} else {
				documentActivity = selectedActivity || '';
			}

			lastLoadedProposalId = proposalId;
		}
	});

	/** @param {string} activity */
	function saveJustification() {
		if (!proposal) return false;

		// Update nominalDana state so Tahap 3 immediately reflects the new value without needing a refresh
		const newApprovedValue = isActivitySupport || isSportsFacility
			? null
			: canSetApprovedValue
				? (isSponsorship ? (parseFloat(maximumProposalValue.replace(/\./g, '')) || proposal.proposed_value) : (parseFloat(approvedValue.replace(/\./g, '')) || proposal.proposed_value))
				: null;

		if (newApprovedValue) {
			nominalDana = formatNumber(newApprovedValue);
		}

		return dbActions.updateProposal(proposalId, {
			flow_status: evaluationResult === 'Ditolak' ? 'Ditolak' : 'Evaluasi',
			justification_region: selectedRegion,
			justification_institution: selectedInstitution,
			justification_activity: selectedActivity || effectiveActivity,
			document_region: documentFieldsTouched ? documentRegion : (selectedRegion || 'Ring I'),
			document_institution: documentFieldsTouched ? documentInstitution : (selectedInstitution || ''),
			document_activity: documentFieldsTouched ? documentActivity : (selectedActivity || effectiveActivity || ''),
			budget_account_code: usesSponsorshipEvaluationFields ? budgetAccountCode || null : null,
			field_officer: usesSponsorshipEvaluationFields
				? String(fieldOfficer || '').trim() || null
				: null,
			maximum_proposal_value: usesSponsorshipEvaluationFields
				? parseFloat(maximumProposalValue.replace(/\./g, '')) || proposal.proposed_value
				: null,
			evaluation_result: evaluationResult,
			nominal_dana: null, // Force reset so Tahap 3 falls back to the newly approved_value
			approved_value:
				isActivitySupport || isSportsFacility
					? null
					: canSetApprovedValue
						? (isSponsorship ? (parseFloat(maximumProposalValue.replace(/\./g, '')) || proposal.proposed_value) : (parseFloat(approvedValue.replace(/\./g, '')) || proposal.proposed_value))
						: null,
			evaluator_notes:
				isSportsFacility || isActivitySupport ? null : String(evaluatorNotes || '').trim() || null,
			activity_date: proposalType === 'Sarana Prasarana' ? activityDate || null : null,
			activity_time: proposalType === 'Sarana Prasarana' ? activityTime || null : null,
			activity_event_name: proposalType === 'Sarana Prasarana' ? activityEventName || null : null,
			activity_location: proposalType === 'Sarana Prasarana' ? activityLocation || null : null,
			activity_day: proposalType === 'Sarana Prasarana' ? activityDay || null : null,
			guest_count: proposalType === 'Sarana Prasarana' ? guestCount || null : null,
			assistance_items: isActivitySupport
				? assistanceItems.filter(
						(item) => String(item.type || '').trim() || String(item.quantity || '').trim()
					)
				: [],
			forwarded_unit: isSportsFacility ? forwardedUnit || null : null,
			workflow_decision: workflowDecision,
			village: String(village || '').trim() || null,
			district: String(district || '').trim() || null,
			regency: String(regency || '').trim() || null,
			province: String(province || '').trim() || null,
			evaluation_date: evaluationDate || null,
			current_stage: currentStage
		});
	}

	function saveEvaluation() {
		if (!proposal) return;
		const updated = saveJustification();
		saveMessage = updated
			? 'Hasil evaluasi berhasil disimpan.'
			: 'Proposal tidak ditemukan, perubahan belum disimpan.';
	}

	function saveStageThreeDocument() {
		if (!proposal) return false;
		if (proposalType !== 'Sarana Prasarana') {
			selectedRegion = documentRegion;
			selectedInstitution = documentInstitution;
			selectedActivity = documentActivity;
		}
		const updated = dbActions.updateProposal(proposalId, {
			evaluation_number: formatEvaluationNumber(evaluationNumber || createEvaluationNumber()),
			letter_date: letterDate || null,
			sponsorship_compensation: String(sponsorshipCompensation || '').trim() || null,
			document_region: documentRegion,
			document_institution: documentInstitution,
			document_activity: documentActivity,
			usul_dana: usulDana,
			nominal_dana: String(nominalDana || '').trim() || '-',
			usul_material: usulMaterial,
			nominal_material: String(nominalMaterial || '').trim() || '-',
			usul_sponsorship: usulSponsorship,
			nominal_sponsorship: String(nominalSponsorship || '').trim() || '-',
			disposition: String(disposition || '').trim() || null,
			memo_izin: String(memoIzin || '').trim() || null,
			evaluator_date: evaluatorDate || null,
			inspector_date: inspectorDate || null,
			evaluator_name: String(evaluatorName || '').trim() || null,
			evaluator_title: String(evaluatorTitle || '').trim() || null,
			inspector_name: String(inspectorName || '').trim() || null,
			inspector_title: String(inspectorTitle || '').trim() || null,
			current_stage: currentStage
		});
		saveMessage = updated
			? 'Lembar evaluasi berhasil disimpan.'
			: 'Proposal tidak ditemukan, perubahan belum disimpan.';
		return updated;
	}

	function printStageThreeDocument() {
		printMode = 'evaluasi';
		setTimeout(() => {
			window.print();
			printMode = '';
		}, 0);
	}

	function printKuitansi() {
		printMode = 'kuitansi';
		setTimeout(() => {
			window.print();
			printMode = '';
		}, 0);
	}

	function printBAP() {
		printMode = 'bap';
		setTimeout(() => {
			window.print();
			printMode = '';
		}, 0);
	}

	/** @param {string} text */
	function wordParagraph(text, bold = false) {
		const lines = String(text).split('\n');
		return new Paragraph({
			children: lines.map(
				(line, i) => new TextRun({ text: line, bold, size: 20, break: i > 0 ? 1 : 0 })
			),
			spacing: { after: 40 }
		});
	}

	/** @param {string} label @param {string} value */
	function wordInfoRow(label, value) {
		return new TableRow({
			children: [
				new TableCell({ children: [wordParagraph(label)] }),
				new TableCell({ children: [wordParagraph(':')] }),
				new TableCell({ children: [wordParagraph(value || '-')] })
			]
		});
	}

	function wordBorders() {
		return {
			top: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
			bottom: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
			left: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
			right: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
			insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
			insideVertical: { style: BorderStyle.SINGLE, size: 4, color: '000000' }
		};
	}

	async function downloadStageThreeWord() {
		if (!proposal) return;
		saveStageThreeDocument();
		const checked = (value) => `\u25A1 ${value}`;
		const document = new Document({
			styles: {
				default: {
					document: {
						run: {
							font: 'Arial'
						}
					}
				}
			},
			sections: [
				{
					properties: { page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } },
					children: isActivitySupport
						? [
								new Paragraph({
									children: [
										new TextRun({ text: effectiveActivity === 'Bus' ? 'PERMINTAAN BANTUAN KENDARAAN' : (effectiveActivity === 'Mess' ? 'PERMINTAAN MESS' : (effectiveActivity === 'Konsumsi' ? 'PERMINTAAN KONSUMSI' : 'PERMINTAAN AKOMODASI / KONSUMSI')), bold: true, size: 24 })
									],
									spacing: { after: 200 }
								}),
								wordParagraph(
									`Dari : VP Komunikasi Korporat\nTelp : 2152\nNomor : 188 /NK.04.06/11/MI/${new Date().getFullYear()}\nTanggal : ${formatDocumentDate(evaluationDate)}`
								),
								wordParagraph(`\nKepada :\nVP Yanum C.q.\nBagian Sarana &\nPerlengkapan`),
								wordParagraph(
									`\nUntuk Kepentingan dinas, kami mohon disediakan fasilitas dengan perincian sebagai berikut:\n`
								),
								wordParagraph(effectiveActivity === 'Bus' ? `I. Kendaraan / Bus` : (effectiveActivity === 'Mess' ? `I. Mess` : `I. Konsumsi`), true),
								wordParagraph(
									`a. Jumlah tamu / peserta : ${guestCount || '-'}\nb. Nama Perusahaan / Instansi : ${proposal.institution_name || '-'}\nc. Lama Kunjungan : -`
								),
								wordParagraph(effectiveActivity === 'Bus' ? `\nII. Rincian Kendaraan` : (effectiveActivity === 'Mess' ? `\nII. Mess` : `\nII. Konsumsi`), true),
								new Table({
									width: { size: 100, type: WidthType.PERCENTAGE },
									borders: wordBorders(),
									rows: [
										new TableRow({
											children: [
												new TableCell({ children: [wordParagraph(effectiveActivity === 'Bus' ? 'Jenis Kendaraan' : (effectiveActivity === 'Mess' ? 'Jenis Mess' : 'Jenis Konsumsi'))] }),
												new TableCell({ children: [wordParagraph('Jumlah')] }),
												new TableCell({ children: [wordParagraph('Waktu')] }),
												new TableCell({ children: [wordParagraph('Keterangan')] })
											]
										}),
										...assistanceItems.map(
											(item) =>
												new TableRow({
													children: [
														new TableCell({ children: [wordParagraph(item.type || '-')] }),
														new TableCell({ children: [wordParagraph(item.quantity || '-')] }),
														new TableCell({ children: [wordParagraph(activityTime || '-')] }),
														new TableCell({ children: [wordParagraph(item.notes || '-')] })
													]
												})
										)
									]
								}),
								wordParagraph(`\nIII. Kegiatan :`, true),
								wordParagraph(
									`a. Acara : ${activityEventName || proposal.description || '-'}\nb. Tempat : ${activityLocation || '-'}\nc. Hari : ${activityDay || '-'}\nd. Tanggal : ${activityDate ? formatDocumentDate(activityDate) : '-'}`
								),
								wordParagraph(`\nIV. Beban Anggaran :`, true),
								wordParagraph(
									`> Dep / Biro / Bidang : Komunikasi Korporat\n> Nomor Rekening : 690120001 (Jamuan & representatif)`
								),
								wordParagraph(`\nAtas Kerjasama Saudara, kami sampaikan terima kasih.\n`),
								new Table({
									width: { size: 100, type: WidthType.PERCENTAGE },
									borders: {
										top: { style: BorderStyle.NONE, size: 0, color: 'auto' },
										bottom: { style: BorderStyle.NONE, size: 0, color: 'auto' },
										left: { style: BorderStyle.NONE, size: 0, color: 'auto' },
										right: { style: BorderStyle.NONE, size: 0, color: 'auto' },
										insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'auto' },
										insideVertical: { style: BorderStyle.NONE, size: 0, color: 'auto' }
									},
									rows: [
										new TableRow({
											children: [
												new TableCell({
													children: [
														wordParagraph(
															`Peminta\nBag. Komunitas & Lembaga\n\n\n\nTaufiq Fannani\n2074892`
														)
													]
												}),
												new TableCell({
													children: [
														wordParagraph(
															`Mengetahui / Menyetujui\nVP Komunikasi Korporat\n\n\n\nAri Primantara\n2125386`
														)
													]
												})
											]
										})
									]
								}),
								wordParagraph(
									`\nLembar 1 : Bagian Sarana & Perlengkapan\nLembar 2 : Unit Kerja Peminta`
								)
							]
						: [
								new Paragraph({
									alignment: AlignmentType.CENTER,
									children: [
										new TextRun({
											text: 'EVALUASI USULAN PEMBERIAN BANTUAN/SPONSORSHIP',
											bold: true,
											size: 24
										}),
										new TextRun({
											text: `Nomor : ${formatEvaluationNumber(evaluationNumber || createEvaluationNumber())}`,
											bold: true,
											size: 24,
											break: 1
										})
									]
								}),
								new Table({
									width: { size: 100, type: WidthType.PERCENTAGE },
									borders: wordBorders(),
									rows: [
										wordInfoRow('Nama Pemohon', proposal.institution_name),
										wordInfoRow('Nomor Surat', proposal.proposal_number),
										wordInfoRow('Tanggal Surat', formatDocumentDate(letterDate)),
										wordInfoRow('Perihal', proposal.description || proposalType),
										wordInfoRow(
											'Diusulkan untuk diberikan',
											`${checked('Bantuan Dana')}    ${checked('Bantuan Material')}    ${checked('Sponsorship')}`
										),
										wordInfoRow('Kompensasi Sponsorship', sponsorshipCompensation)
									]
								}),
								wordParagraph('Alasan Pemberian Bantuan :', true),
								new Table({
									width: { size: 100, type: WidthType.PERCENTAGE },
									borders: {
										top: { style: BorderStyle.NONE, size: 0, color: 'auto' },
										bottom: { style: BorderStyle.NONE, size: 0, color: 'auto' },
										left: { style: BorderStyle.NONE, size: 0, color: 'auto' },
										right: { style: BorderStyle.NONE, size: 0, color: 'auto' },
										insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'auto' },
										insideVertical: { style: BorderStyle.NONE, size: 0, color: 'auto' }
									},
									rows: [
										new TableRow({
											children: [
												new TableCell({
													children: [
														wordParagraph(
															[
																'Ring I',
																'Ring II',
																'Ring III',
																'Ring IV',
																'Luar Gresik',
																'Instalasi Pabrik'
															]
																.map((item) => checked(item))
																.join('\n'),
															true
														)
													]
												}),
												new TableCell({
													children: [
														wordParagraph(
															[
																'Desa / Kelurahan',
																'LPMK / BPD',
																'Karang Taruna',
																'Institusi Pendidikan',
																'Instansi Pemerintah',
																'Lembaga Keagamaan',
																'RT/RW',
																'Komunitas / Lembaga Lainnya'
															]
																.map((item) => checked(item))
																.join('\n'),
															true
														)
													]
												}),
												new TableCell({
													children: [
														wordParagraph(
															activityOptions.map((item) => checked(item)).join('\n'),
															true
														)
													]
												})
											]
										})
									]
								}),
								new Paragraph({
									children: [
										new TextRun({
											text: '- Evaluasi usulan bantuan ini sesuai dengan memo izin prinsip nomor :',
											size: 20
										}),
										new TextRun({
											text: `${memoIzin || '-'}`,
											size: 20,
											break: 1
										})
									],
									spacing: { after: 40 }
								}),
								wordParagraph(`Disposisi : `, true),
								new Table({
									width: { size: 100, type: WidthType.PERCENTAGE },
									borders: wordBorders(),
									rows: [
										new TableRow({
											children: [
												new TableCell({
													children: [
														wordParagraph(
															`Tanggal :\nDievaluasi Oleh\n\n\n\n\nDoni Aru Sunggoro\nAssociate Officer Hubungan Komunitas`
														)
													]
												}),
												new TableCell({
													children: [
														wordParagraph(
															`Tanggal :\nDiperiksa Oleh\n\n\n\n\nTaufiq Fannani\nAVP Komunitas Lembaga\n2074892`
														)
													]
												}),
												new TableCell({
													children: [
														wordParagraph(
															`Tanggal :\nMenyetujui\n\n\n\n\nAri Primantara\nVP Komunikasi Korporat\n2125386`
														)
													]
												})
											]
										})
									]
								})
							]
				}
			]
		});
		const blob = await Packer.toBlob(document);
		const url = URL.createObjectURL(blob);
		const link = window.document.createElement('a');
		link.href = url;
		link.download = `Evaluasi-${proposal.id.replace('/', '-')}.docx`;
		link.click();
		URL.revokeObjectURL(url);
	}

	/** @param {string} value */
	function formatDocumentDate(value) {
		if (!value) return '-';
		if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
			return new Intl.DateTimeFormat('id-ID', {
				day: 'numeric',
				month: 'long',
				year: 'numeric'
			}).format(new Date(`${value}T00:00:00`));
		}
		return value;
	}

	function addAssistanceItem() {
		assistanceItems = [...assistanceItems, { type: '', quantity: '', notes: '' }];
	}

	/** @param {number} index */
	function removeAssistanceItem(index) {
		if (assistanceItems.length === 1) {
			assistanceItems = [{ type: '', quantity: '', notes: '' }];
			return;
		}
		assistanceItems = assistanceItems.filter((_, itemIndex) => itemIndex !== index);
	}

	/** @param {Event} event */
	function handleApprovedValueInput(event) {
		const input = /** @type {HTMLInputElement} */ (event.currentTarget);
		approvedValue = formatNumber(input.value);
	}

	/** @param {Event} event */
	function handleEvaluationFileInput(event) {
		const input = /** @type {HTMLInputElement} */ (event.currentTarget);
		const file = input.files?.[0];
		if (!file || !proposal) return;

		dbActions.addDocument({
			file_name: file.name,
			file_path: `/uploads/${file.name}`,
			file_size: file.size,
			mime_type: file.type || 'application/octet-stream',
			document_type: 'Evaluasi Fasilitas Olahraga',
			linked_type: 'Proposal',
			linked_id: proposalId
		});
		evaluationFileName = file.name;
	}

	let confirmModal = $state({
		show: false,
		title: '',
		message: '',
		action: '',
		buttonText: ''
	});

	function validateStage() {
		if (currentStage === 1 && usesSponsorshipEvaluationFields) {
			if (!budgetAccountCode) return 'Rekening Anggaran Yang Dituju harus diisi.';
			if (!maximumProposalValue) return 'Nilai Usulan Maksimum harus diisi.';
			if (!String(fieldOfficer || '').trim()) return 'Petugas Lapangan harus diisi.';
		}

		// Validation for Hasil Evaluasi (either in Stage 1 for Sponsorship, or Stage 2 for Sarana Prasarana)
		if ((currentStage === 1 && isSponsorship) || (currentStage === 2 && proposalType === 'Sarana Prasarana')) {
			if (evaluationResult === 'Ditolak' && !isActivitySupport && !isSportsFacility) {
				if (!String(evaluatorNotes || '').trim()) return 'Penjelasan alasan penolakan harus diisi.';
			}
			if (evaluationResult === 'Dibantu' && !isActivitySupport && !isSportsFacility && !isSponsorship) {
				if (!approvedValue) return 'Usulan Penetapan Nilai Bantuan harus diisi.';
			}
			if (isSportsFacility) {
				if (!String(forwardedUnit || '').trim()) return 'Unit Kerja Tujuan harus diisi.';
				if (!evaluationFileName) return 'Berkas Pendukung (Evaluasi) harus diupload.';
			}
		}

		if (currentStage === 2) {
			if (evaluationResult === 'Ditolak' && !isActivitySupport && !isSportsFacility) {
				if (!String(evaluatorNotes || '').trim()) return 'Penjelasan alasan penolakan harus diisi.';
			}
			if (evaluationResult === 'Dibantu' && !isActivitySupport && !isSportsFacility && !isSponsorship) {
				if (!approvedValue) return 'Usulan Penetapan Nilai Bantuan harus diisi.';
			}

			if (isActivitySupport) {
				if (!activityDate) return 'Tanggal Kegiatan harus diisi.';
				if (!activityTime) return 'Waktu Kegiatan harus diisi.';
				const hasItems = assistanceItems.some(
					(item) => String(item.type || '').trim() && String(item.quantity || '').trim()
				);
				if (!hasItems) return 'Minimal satu Jenis Bantuan beserta Jumlahnya harus diisi.';
			}

			if (isSportsFacility) {
				if (!String(forwardedUnit || '').trim()) return 'Unit Kerja Tujuan harus diisi.';
				if (!evaluationFileName) return 'Berkas Pendukung (Evaluasi) harus diupload.';
			}
		}

		return '';
	}

	function saveDraft() {
		if (currentStage >= 3 && currentStage < 5) saveStageThreeDocument();
		else saveJustification();

		alert('Draft berhasil disimpan!');
		goto('/proposal');
	}

	function triggerApprove() {
		const validationError = validateStage();
		if (validationError) {
			alert(validationError); // Simple native alert for validation
			return;
		}

		confirmModal = {
			show: true,
			title: currentStage === 1 ? (isSponsorship ? 'Simpan & Lanjut ke Penyaluran' : 'Ajukan Proposal') : 'Approve Tahap Ini',
			message:
				currentStage === 1
					? (isSponsorship ? 'Apakah Anda yakin data evaluasi sudah benar dan ingin memprosesnya ke tahap Penyaluran?' : 'Apakah Anda yakin ingin mengajukan proposal ini ke tahap Evaluasi?')
					: 'Apakah Anda yakin data evaluasi sudah benar dan ingin menyetujuinya?',
			action: 'approve',
			buttonText: 'Ya, Lanjutkan'
		};
	}

	function executeConfirmAction() {
		if (confirmModal.action === 'cancel') {
			if (!proposal) return;
			dbActions.updateProposal(proposalId, { flow_status: 'Ditolak' });
			goto('/proposal');
		} else if (confirmModal.action === 'approve') {
			executeNext();
		}
		confirmModal.show = false;
	}

			function getActor(status) {
		if (status.includes('Bapak Doni') || status.includes('3B')) return 'Doni Aru Sunggoro';
		if (status.includes('Bapak Taufiq') || status.includes('3C')) return 'Taufiq Fannani';
		if (status.includes('Bapak Ari') || status.includes('Review Surat')) return 'Ari Primantara';
		return 'Maftuh Suadi';
	}

	function triggerUndo() {
		if (!proposal) return;
		let prevStage = Number(currentStage);

		if (proposalType === 'Sarana Prasarana') {
			if (prevStage === 6) prevStage = 5;
			else if (prevStage === 5) prevStage = 4;
			else if (prevStage === 4) prevStage = 3.6;
			else if (prevStage === 3.6) prevStage = 3.3;
			else if (prevStage === 3.3) prevStage = 3;
			else if (prevStage === 3) prevStage = 2;
			else prevStage = Math.max(1, prevStage - 1);
		} else {
			if (prevStage === 6) prevStage = 5;
			else if (prevStage === 5) prevStage = 4;
			else if (prevStage === 4) prevStage = 3.6;
			else if (prevStage === 3.6) prevStage = 3.5;
			else if (prevStage === 3.5) prevStage = 3;
			else if (prevStage === 3) prevStage = 1; // Skipped stage 2
			else prevStage = Math.max(1, prevStage - 1);
		}

		currentStage = prevStage;

		let flowStatus = 'Evaluasi';
		if (prevStage === 1) flowStatus = 'Baru';
		else if (prevStage === 2) flowStatus = 'Evaluasi';
		else if (prevStage === 3) flowStatus = 'Realisasi';
		else if (prevStage === 3.3 || prevStage === 3.5) flowStatus = 'Persetujuan Bapak Doni';
		else if (prevStage === 3.6) flowStatus = 'Persetujuan Bapak Taufiq';
		else if (prevStage === 4) flowStatus = 'Persetujuan Bapak Ari';
		else if (prevStage === 5) flowStatus = 'Upload Dokumen';

		dbActions.updateProposal(proposalId, {
			current_stage: prevStage,
			flow_status: flowStatus
		});
		dbActions.addProposalHistory(proposalId, flowStatus, getActor(flowStatus));
	}

	function executeNext() {
		if (!proposal) return;
		const stageNum = Number(currentStage);
		if (stageNum >= 3 && stageNum < 5) saveStageThreeDocument();
		else saveJustification();

		if (stageNum === 4) {
			currentStage = 5;
			dbActions.updateProposal(proposalId, { current_stage: 5, flow_status: 'Upload Dokumen' });
			dbActions.addProposalHistory(proposalId, 'Upload Dokumen', getActor('Upload Dokumen'));
			return;
		}
		if (stageNum === 5) {
			dbActions.updateProposal(proposalId, {
				current_stage: 6,
				flow_status: 'Selesai (Realisasi)',
				status: 'Selesai',
				recommendation_status: 'Disetujui',
				transaction_date: transactionDate || new Date().toISOString().split('T')[0]
			});
			dbActions.addProposalHistory(proposalId, 'Selesai (Realisasi)', getActor('Selesai'));
			goto('/realisasi');
			return;
		}

		if (stageNum === 1 && isSponsorship) {
			const nextStage = 3;
			currentStage = nextStage;
			dbActions.updateProposal(proposalId, {
				current_stage: nextStage,
				flow_status: 'Realisasi'
			});
			dbActions.addProposalHistory(proposalId, 'Realisasi', getActor('Realisasi'));
			return;
		}

		if (proposalType === 'Sarana Prasarana') {
			if (stageNum === 1) {
				currentStage = 2;
				dbActions.updateProposal(proposalId, { current_stage: 2, flow_status: 'Evaluasi' });
				dbActions.addProposalHistory(proposalId, 'Evaluasi', getActor('Evaluasi'));
				return;
			}
			if (stageNum === 2) {
				currentStage = 3;
				dbActions.updateProposal(proposalId, { current_stage: 3, flow_status: 'Realisasi' });
				dbActions.addProposalHistory(proposalId, 'Realisasi', getActor('Realisasi'));
				return;
			}
			if (stageNum === 3) {
				currentStage = 3.3;
				dbActions.updateProposal(proposalId, { current_stage: 3.3, flow_status: 'Persetujuan Bapak Doni' });
				dbActions.addProposalHistory(proposalId, 'Persetujuan Bapak Doni', getActor('Persetujuan Bapak Doni'));
				return;
			}
			if (stageNum === 3.3 || stageNum === 3.5) {
				currentStage = 3.6;
				dbActions.updateProposal(proposalId, { current_stage: 3.6, flow_status: 'Persetujuan Bapak Taufiq' });
				dbActions.addProposalHistory(proposalId, 'Persetujuan Bapak Taufiq', getActor('Persetujuan Bapak Taufiq'));
				return;
			}
			if (stageNum === 3.6) {
				currentStage = 4;
				dbActions.updateProposal(proposalId, { current_stage: 4, flow_status: 'Persetujuan Bapak Ari' });
				dbActions.addProposalHistory(proposalId, 'Persetujuan Bapak Ari', getActor('Persetujuan Bapak Ari'));
				return;
			}
			if (stageNum < 4) {
				const nextStage = stageNum + 1;
				currentStage = nextStage;
				dbActions.updateProposal(proposalId, {
					current_stage: nextStage,
					flow_status: nextStage === 3 ? 'Realisasi' : 'Evaluasi'
				});
				dbActions.addProposalHistory(proposalId, nextStage === 3 ? 'Realisasi' : 'Evaluasi', getActor(nextStage === 3 ? 'Realisasi' : 'Evaluasi'));
				return;
			}
		} else {
			// Bantuan Dana / Sponsorship
			if (stageNum === 1) {
				currentStage = 3;
				dbActions.updateProposal(proposalId, { current_stage: 3, flow_status: 'Realisasi' });
				dbActions.addProposalHistory(proposalId, 'Realisasi', getActor('Realisasi'));
				return;
			}
			if (stageNum === 3) {
				currentStage = 3.5;
				dbActions.updateProposal(proposalId, { current_stage: 3.5, flow_status: 'Persetujuan Bapak Doni' });
				dbActions.addProposalHistory(proposalId, 'Persetujuan Bapak Doni', getActor('Persetujuan Bapak Doni'));
				return;
			}
			if (stageNum === 3.5) {
				currentStage = 3.6;
				dbActions.updateProposal(proposalId, { current_stage: 3.6, flow_status: 'Persetujuan Bapak Taufiq' });
				dbActions.addProposalHistory(proposalId, 'Persetujuan Bapak Taufiq', getActor('Persetujuan Bapak Taufiq'));
				return;
			}
			if (stageNum === 3.6) {
				currentStage = 4;
				dbActions.updateProposal(proposalId, { current_stage: 4, flow_status: 'Persetujuan Bapak Ari' });
				dbActions.addProposalHistory(proposalId, 'Persetujuan Bapak Ari', getActor('Persetujuan Bapak Ari'));
				return;
			}
			if (stageNum < 4) {
				const nextStage = stageNum + 1;
				currentStage = nextStage;
				dbActions.updateProposal(proposalId, {
					current_stage: nextStage,
					flow_status: nextStage === 3 ? 'Realisasi' : 'Evaluasi'
				});
				dbActions.addProposalHistory(proposalId, nextStage === 3 ? 'Realisasi' : 'Evaluasi', getActor(nextStage === 3 ? 'Realisasi' : 'Evaluasi'));
				return;
			}
		}
	}
</script>

<svelte:head>
	<title>Evaluasi Tim | PUDAK</title>
</svelte:head>

<div class="mx-auto max-w-7xl space-y-6 pb-12">
	<div class="print-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 shadow-sm">
		<div class="flex flex-col justify-between gap-5 md:flex-row md:items-center">
			<div>
				<div class="mb-3 flex items-center gap-2">
					<span
						class="rounded-full bg-blue-900 px-4 py-1 text-xs font-bold tracking-wider text-white uppercase"
						>Tahap {currentStage}</span
					>
					<span
						class="flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-600"
						><span class="h-2 w-2 rounded-full bg-amber-500"></span>Sedang Berlangsung</span
					>
				</div>
				<h1 class="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
					{stages[Math.floor(currentStage) - 1].title}
				</h1>
			</div>
			<div class="flex items-center gap-3">
				<button
					onclick={executeNext}
					disabled={!proposal || currentStage === 6}
					class="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
					><CheckSquare size={17} />
					{currentStage === 4
						? 'Lanjut ke Upload Dokumen'
						: currentStage === 6
							? 'Proposal Diarsipkan'
							: 'Tahap Selesai'}</button
				>
			</div>
		</div>
	</div>

	<div
		class="print-hidden grid grid-cols-1 gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 shadow-sm md:grid-cols-6"
	>
		{#each stages as stage}
			<button
				disabled={proposal?.current_stage === 6 && stage.number < 5}
				onclick={() => {
					// if clicking back to stage 3 from a later stage, just go to 3
					if (stage.number === 3 && currentStage > 3) currentStage = 3;
					else currentStage = stage.number;
				}}
				class="min-h-[150px] rounded-lg p-6 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-70 {Math.floor(
					currentStage
				) === stage.number
					? 'bg-blue-900 text-white'
					: Math.floor(currentStage) > stage.number
						? 'bg-blue-50 text-blue-900'
						: 'bg-slate-50 dark:bg-slate-900 text-slate-400'}"
			>
				<div class="flex items-center gap-3">
					<span
						class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg {Math.floor(
							currentStage
						) === stage.number
							? 'bg-white dark:bg-slate-800 text-blue-700'
							: Math.floor(currentStage) > stage.number
								? 'bg-blue-600 text-white'
								: 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'} font-bold"
						>{#if Math.floor(currentStage) > stage.number}<Check
								size={18}
							/>{:else}{stage.number}{/if}</span
					>
					<div>
						<p class="text-sm font-semibold uppercase opacity-70">
							Tahap {isSponsorship && stage.number > 1 ? stage.number - 1 : stage.number}{(currentStage === 3.3 || currentStage === 3.5) &&
							stage.number === 3
								? 'B'
								: currentStage === 3.6 && stage.number === 3
									? 'C'
									: ''}
						</p>
						<p class="text-base leading-tight font-semibold">{stage.title}</p>
						<p class="mt-2 text-sm opacity-70">{stage.subtitle}</p>
					</div>
				</div>
			</button>
		{/each}
	</div>

	<div class="print-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
		<div class="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
			<div>
				<div class="mb-3 flex items-center gap-3">
					<span class="rounded-md bg-blue-50 px-3 py-1 font-mono text-sm font-bold text-blue-900"
						># {formatProposalId(proposalId)}</span
					>
					<span class="h-6 w-px bg-slate-200 dark:bg-slate-700"></span>
					<span class="font-semibold text-slate-800 dark:text-slate-100"
						>{proposal?.institution_name || 'Proposal tidak ditemukan'}</span
					>
				</div>
				<div class="flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
					<span class="flex items-center gap-2"
						><MapPin size={16} class="text-blue-500" />{proposal?.applicant_address ||
							'Alamat pemohon belum diisi'}</span
					><span class="h-5 w-px bg-slate-200 dark:bg-slate-700"></span><span
						>Pengajuan: <strong class="font-mono text-slate-800 dark:text-slate-100"
							>Rp {new Intl.NumberFormat('id-ID').format(proposal?.proposed_value || 0)}</strong
						></span
					>
				</div>
			</div>
			<div class="text-sm text-slate-500 dark:text-slate-400">
				Kategori: <strong class="text-slate-800 dark:text-slate-100">{proposal?.category || '-'}</strong>
			</div>
		</div>
	</div>

	{#if currentStage === 1 && hasEvaluationForm}
		<div class="rounded-xl border-2 border-amber-200 bg-white dark:bg-slate-800 p-6 shadow-sm">
			<div class="mb-5 flex items-center gap-3 border-b border-slate-100 dark:border-slate-700 pb-4">
				<Sparkles size={22} class="text-amber-500" />
				<h2 class="text-lg font-bold text-slate-800 dark:text-slate-100">Alasan Pemberian Bantuan</h2>
			</div>
			<div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
				<div class="rounded-lg border border-slate-200 dark:border-slate-700 p-4">
					<h3 class="mb-3 font-bold text-slate-800 dark:text-slate-100 flex items-center justify-between">
						<span>A. Wilayah</span>
						{#if selectedRegion}
							<span class="text-xs font-semibold text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full">{selectedRegion}</span>
						{/if}
					</h3>
					<div class="space-y-2">
						{#each regionOptions as option}
							<button
								type="button"
								onclick={() => {
									selectedRegion = option;
									if (!documentFieldsTouched) documentRegion = option;
								}}
								class="flex w-full cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm transition-all select-none text-left {selectedRegion === option ? 'border-blue-600 bg-blue-50/90 dark:bg-blue-950/50 text-blue-950 dark:text-blue-100 font-bold shadow-xs ring-2 ring-blue-500/30' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'}"
							>
								<div class="flex items-center gap-3">
									<span class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors {selectedRegion === option ? 'border-blue-600 bg-blue-600' : 'border-slate-300 dark:border-slate-500 bg-white dark:bg-slate-700'}">
										{#if selectedRegion === option}
											<span class="h-1.5 w-1.5 rounded-full bg-white"></span>
										{/if}
									</span>
									<span>{option}</span>
								</div>
								{#if selectedRegion === option}
									<span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs">
										<Check size={13} strokeWidth={3} />
									</span>
								{/if}
							</button>
						{/each}
					</div>
				</div>
				<div class="rounded-lg border border-slate-200 dark:border-slate-700 p-4">
					<h3 class="mb-3 font-bold text-slate-800 dark:text-slate-100 flex items-center justify-between">
						<span>B. Instansi / Lembaga</span>
						{#if selectedInstitution}
							<span class="text-xs font-semibold text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full truncate max-w-[150px]">{selectedInstitution}</span>
						{/if}
					</h3>
					<div class="space-y-2">
						{#each institutionOptions as option}
							<button
								type="button"
								onclick={() => {
									selectedInstitution = option;
									if (!documentFieldsTouched) documentInstitution = option;
								}}
								class="flex w-full cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm transition-all select-none text-left {selectedInstitution === option ? 'border-blue-600 bg-blue-50/90 dark:bg-blue-950/50 text-blue-950 dark:text-blue-100 font-bold shadow-xs ring-2 ring-blue-500/30' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'}"
							>
								<div class="flex items-center gap-3">
									<span class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors {selectedInstitution === option ? 'border-blue-600 bg-blue-600' : 'border-slate-300 dark:border-slate-500 bg-white dark:bg-slate-700'}">
										{#if selectedInstitution === option}
											<span class="h-1.5 w-1.5 rounded-full bg-white"></span>
										{/if}
									</span>
									<span>{option}</span>
								</div>
								{#if selectedInstitution === option}
									<span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs">
										<Check size={13} strokeWidth={3} />
									</span>
								{/if}
							</button>
						{/each}
					</div>
				</div>
				<div class="rounded-lg border border-slate-200 dark:border-slate-700 p-4">
					<h3 class="mb-3 font-bold text-slate-800 dark:text-slate-100 flex items-center justify-between">
						<span>C. Jenis Kegiatan</span>
						{#if effectiveActivity}
							<span class="text-xs font-semibold text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full">{effectiveActivity}</span>
						{/if}
					</h3>
					<div class="space-y-2">
						{#each activityOptions as option}
							<button
								type="button"
								onclick={() => {
									selectedActivity = option;
									if (!documentFieldsTouched) documentActivity = option;
								}}
								class="flex w-full cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm transition-all select-none text-left {effectiveActivity === option ? 'border-blue-600 bg-blue-50/90 dark:bg-blue-950/50 text-blue-950 dark:text-blue-100 font-bold shadow-xs ring-2 ring-blue-500/30' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'}"
							>
								<div class="flex items-center gap-3">
									<span class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors {effectiveActivity === option ? 'border-blue-600 bg-blue-600' : 'border-slate-300 dark:border-slate-500 bg-white dark:bg-slate-700'}">
										{#if effectiveActivity === option}
											<span class="h-1.5 w-1.5 rounded-full bg-white"></span>
										{/if}
									</span>
									<span>{option}</span>
								</div>
								{#if effectiveActivity === option}
									<span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs">
										<Check size={13} strokeWidth={3} />
									</span>
								{/if}
							</button>
						{/each}
					</div>
				</div>
			</div>

			{#if usesSponsorshipEvaluationFields}
				<div class="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
					<div class="space-y-2">
						<label for="budget-account" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
							>Rekening Anggaran Yang Dituju</label
						>
						<select
							id="budget-account"
							bind:value={budgetAccountCode}
							class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
						>
							<option value="" disabled selected hidden>Pilih rekening anggaran</option>
							{#each db.budgets as budget}
								<option value={budget.account_code}
									>{budget.account_name} ({budget.account_code})</option
								>
							{/each}
						</select>
					</div>
					<div class="space-y-2">
						<label for="maximum-value" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
							>Nilai Usulan Bantuan</label
						>
						<div
							class="flex items-center gap-3 rounded-lg border border-emerald-300 bg-emerald-50/40 px-4 py-2"
						>
							<span class="font-bold text-emerald-700">Rp</span>
							<input
								id="maximum-value"
								type="text"
								inputmode="numeric"
								value={maximumProposalValue}
								oninput={handleMaximumValueInput}
								placeholder={formatNumber(proposal?.proposed_value || 0)}
								class="w-full bg-transparent py-1 font-mono font-bold text-emerald-700 outline-none"
							/>
							<span
								class="rounded-md bg-emerald-100 px-2 py-1 text-xs font-bold whitespace-nowrap text-emerald-700"
								>Maksimum Pagu</span
							>
						</div>
					</div>
					<div class="space-y-2 md:col-span-2">
						<label for="field-officer" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
							>Petugas Lapangan</label
						>
						<input
							id="field-officer"
							type="text"
							bind:value={fieldOfficer}
							placeholder="Masukkan nama petugas lapangan"
							class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>
				</div>
			{/if}

			{#if isSponsorship}
			<div class="border-t border-slate-100 dark:border-slate-700 pt-5">
				<h2 class="text-xl font-bold text-slate-800 dark:text-slate-100">Hasil Evaluasi</h2>
				<div class="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
					<div class="space-y-2">
						<label for="evaluation-result" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
							>Hasil Evaluasi</label
						><select
							id="evaluation-result"
							bind:value={evaluationResult}
							class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							><option value="Dibantu">Dibantu</option><option value="Ditolak">Ditolak</option
							><option value="Diteruskan Unit Kerja Lain">Diteruskan Unit Kerja Lain</option
							></select
						>
					</div>

					{#if proposalType === 'Sarana Prasarana'}
						<div class="space-y-2">
							<label for="activity-event-name" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Nama Kegiatan / Acara</label
							><input
								id="activity-event-name"
								type="text"
								bind:value={activityEventName}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<div class="space-y-2">
							<label for="event-date-str" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Tanggal Pelaksanaan</label
							><input
								id="event-date-str"
								type="date"
								bind:value={activityDate}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
					{:else}
						<div class="space-y-2">
							<label for="evaluation-date" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Tanggal Evaluasi</label
							>
							<input
								id="evaluation-date"
								type="date"
								bind:value={evaluationDate}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<div class="space-y-2">
							<label for="forwarded-unit" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Diteruskan ke Unit Kerja</label
							><input
								id="forwarded-unit"
								type="text"
								bind:value={forwardedUnit}
								placeholder="Kosongkan jika tidak diteruskan"
								disabled={evaluationResult !== 'Diteruskan Unit Kerja Lain'}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-slate-100"
							/>
						</div>
					{/if}

					{#if isSportsFacility}
						<div class="space-y-2 md:col-span-2">
							<label class="block text-sm font-semibold text-slate-700 dark:text-slate-300">Berkas Pendukung (Evaluasi)</label>
							<div class="flex items-center gap-3">
								<button
									onclick={() => document.getElementById('evaluation-file')?.click()}
									class="flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
								>
									<FileText size={16} /> Pilih File
								</button>
								<span class="text-sm text-slate-600 dark:text-slate-400 truncate">{evaluationFileName || 'Belum ada file dipilih'}</span>
							</div>
							<input
								id="evaluation-file"
								type="file"
								accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
								onchange={handleEvaluationFileInput}
								class="sr-only"
							/>
						</div>
					{:else}
						<div class="space-y-2 md:col-span-2">
							<label for="evaluator-notes" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Penjelasan</label
							><textarea
								id="evaluator-notes"
								bind:value={evaluatorNotes}
								rows="5"
								placeholder="Tuliskan penjelasan hasil evaluasi..."
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							></textarea>
						</div>
					{/if}
				</div>
			</div>
			{/if}
		</div>
	{:else if currentStage === 2 && proposalType === 'Sarana Prasarana'}
		<div class="space-y-6 rounded-xl border-2 border-blue-200 bg-white dark:bg-slate-800 p-6 shadow-sm">
			<div class="flex items-start justify-between border-b border-slate-100 dark:border-slate-700 pb-4">
				<h2 class="text-xl font-bold text-slate-800 dark:text-slate-100">Ringkasan Proposal</h2>
				<div class="flex items-center gap-3">
					{#if saveMessage}
						<p class="text-sm font-semibold text-emerald-700">{saveMessage}</p>
					{/if}
					<button
						onclick={saveEvaluation}
						class="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
						><Save size={17} /> Simpan Hasil Evaluasi</button
					>
				</div>
			</div>
			<div class="grid grid-cols-1 gap-4 rounded-lg bg-slate-50 dark:bg-slate-900 p-5 md:grid-cols-2 lg:grid-cols-3">
				<div>
					<p class="text-xs font-semibold text-slate-500 dark:text-slate-400">No. Register</p>
					<p class="mt-1 font-mono font-bold text-slate-800 dark:text-slate-100">{proposal?.registration_number || proposal?.id || '-'}</p>
				</div>
				<div>
					<p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Nomor Surat</p>
					<p class="mt-1 font-semibold text-slate-800 dark:text-slate-100">{proposal?.proposal_number || '-'}</p>
				</div>
				<div>
					<p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Nama Lembaga</p>
					<p class="mt-1 font-semibold text-slate-800 dark:text-slate-100">{proposal?.institution_name || '-'}</p>
				</div>
				<div>
					<p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Desa / Kelurahan</p>
					<p class="mt-1 font-semibold text-slate-800 dark:text-slate-100">{village || '-'}</p>
				</div>
				<div>
					<p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Kecamatan</p>
					<p class="mt-1 font-semibold text-slate-800 dark:text-slate-100">{district || '-'}</p>
				</div>
				<div>
					<p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Kabupaten / Kota</p>
					<p class="mt-1 font-semibold text-slate-800 dark:text-slate-100">{regency || '-'}</p>
				</div>
				<div>
					<p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Provinsi</p>
					<p class="mt-1 font-semibold text-slate-800 dark:text-slate-100">{province || '-'}</p>
				</div>
			</div>

			<div class="border-t border-slate-100 dark:border-slate-700 pt-5">
				<h2 class="text-xl font-bold text-slate-800 dark:text-slate-100">Hasil Evaluasi</h2>
				<div class="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
					<div class="space-y-2">
						<label for="evaluation-result" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
							>Hasil Evaluasi</label
						><select
							id="evaluation-result"
							bind:value={evaluationResult}
							class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							><option value="Dibantu">Dibantu</option><option value="Ditolak">Ditolak</option
							><option value="Diteruskan Unit Kerja Lain">Diteruskan Unit Kerja Lain</option
							></select
						>
					</div>
					{#if !isActivitySupport && !isSportsFacility}
						<div class="space-y-2">
							<label for="approved-value" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Usulan Penetapan Nilai Bantuan</label
							>
							<div
								class:opacity-60={!canSetApprovedValue}
								class="flex items-center gap-3 rounded-lg border border-emerald-300 bg-emerald-50/40 px-4 py-2"
							>
								<span class="font-bold text-emerald-700">Rp</span>
								<input
									id="approved-value"
									type="text"
									inputmode="numeric"
									value={approvedValue}
									oninput={handleApprovedValueInput}
									disabled={!canSetApprovedValue}
									placeholder={formatNumber(proposal?.proposed_value || 0)}
									class="w-full bg-transparent py-1 font-mono font-bold text-emerald-700 outline-none disabled:cursor-not-allowed"
								/>
							</div>
							<p class="text-xs text-slate-500 dark:text-slate-400">Nilai bantuan yang ditetapkan setelah evaluasi.</p>
						</div>
					{/if}
					{#if proposalType === 'Sarana Prasarana'}
						<div class="space-y-2">
							<label for="activity-event-name" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Acara</label
							>
							<input
								id="activity-event-name"
								type="text"
								bind:value={activityEventName}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<div class="space-y-2">
							<label for="activity-location" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Tempat</label
							>
							<input
								id="activity-location"
								type="text"
								bind:value={activityLocation}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<div class="space-y-2">
							<label for="activity-day" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Hari Kegiatan</label
							>
							<input
								id="activity-day"
								type="text"
								placeholder="Contoh: Senin"
								bind:value={activityDay}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<div class="space-y-2 relative">
							<div class="flex items-center justify-between">
								<label for="activity-date" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
									>Tanggal Kegiatan</label
								>
								<button
									type="button"
									onclick={() => (showDatePickerModal = !showDatePickerModal)}
									class="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
								>
									<Calendar size={13} />
									<span>{showDatePickerModal ? 'Tutup Kalender' : 'Buka Kalender Pemilih'}</span>
								</button>
							</div>

							<div class="relative">
								<input
									id="activity-date"
									type="text"
									placeholder="Pilih dari kalender atau ketik manual (cth: 12, 16, 18 Des 2026 atau 12 - 14 Des 2026)"
									bind:value={activityDate}
									class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-4 pr-11 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
								/>
								<button
									type="button"
									onclick={() => (showDatePickerModal = !showDatePickerModal)}
									class="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-blue-600 transition-colors"
									title="Buka Kalender Interaktif"
								>
									<Calendar size={18} />
								</button>
							</div>

							<!-- Pop-up Kalender Pemilih Tanggal (Multi & Range) -->
							{#if showDatePickerModal}
								<div class="absolute z-50 left-0 right-0 mt-2 sm:right-auto sm:w-[360px] rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
									<!-- Mode Selector Tabs -->
									<div class="flex rounded-lg bg-slate-100 dark:bg-slate-900 p-1 text-xs font-bold mb-3 border border-slate-200 dark:border-slate-700">
										<button
											type="button"
											onclick={() => { pickerMode = 'multiple'; }}
											class="flex-1 py-1.5 rounded-md text-center transition-all {pickerMode === 'multiple' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}"
										>
											Beberapa Tanggal
										</button>
										<button
											type="button"
											onclick={() => { pickerMode = 'range'; }}
											class="flex-1 py-1.5 rounded-md text-center transition-all {pickerMode === 'range' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}"
										>
											Rentang Hari
										</button>
										<button
											type="button"
											onclick={() => { pickerMode = 'single'; }}
											class="flex-1 py-1.5 rounded-md text-center transition-all {pickerMode === 'single' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}"
										>
											1 Hari
										</button>
									</div>

									<!-- Calendar Header (Month / Year Navigation) -->
									<div class="flex items-center justify-between mb-3 px-1">
										<button
											type="button"
											onclick={prevPickerMonth}
											class="p-1 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-800 transition-colors"
										>
											<ChevronLeft size={16} />
										</button>
										<span class="text-xs font-extrabold text-slate-800 dark:text-slate-100">
											{ID_MONTH_NAMES[pickerMonth]} {pickerYear}
										</span>
										<button
											type="button"
											onclick={nextPickerMonth}
											class="p-1 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-800 transition-colors"
										>
											<ChevronRight size={16} />
										</button>
									</div>

									<!-- Days Header -->
									<div class="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 mb-1">
										<span>SEN</span>
										<span>SEL</span>
										<span>RAB</span>
										<span>KAM</span>
										<span>JUM</span>
										<span class="text-blue-500">SAB</span>
										<span class="text-red-500">MIN</span>
									</div>

									<!-- Calendar Grid -->
									<div class="grid grid-cols-7 gap-1 text-xs">
										{#each pickerCells as cell}
											{@const isSelected = selectedDates.includes(cell.dateStr)}
											{@const isStart = rangeStart === cell.dateStr}
											{@const isEnd = rangeEnd === cell.dateStr}
											{@const isInRange = rangeStart && rangeEnd && new Date(cell.dateStr) > new Date(rangeStart) && new Date(cell.dateStr) < new Date(rangeEnd)}
											{@const isHighlighted = isSelected || isStart || isEnd}
											
											<button
												type="button"
												onclick={() => handleDateCellClick(cell.dateStr)}
												class="h-8 rounded-lg font-semibold flex items-center justify-center transition-all
													{isHighlighted ? 'bg-blue-600 text-white font-extrabold shadow-sm scale-105' : ''}
													{isInRange ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 rounded-none' : ''}
													{!isHighlighted && !isInRange && cell.isCurrentMonth ? 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700' : ''}
													{!isHighlighted && !isInRange && !cell.isCurrentMonth ? 'text-slate-300 dark:text-slate-600 opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800' : ''}"
											>
												{cell.day}
											</button>
										{/each}
									</div>

									<!-- Hints & Actions Footer -->
									<div class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs">
										<div class="text-[11px] text-slate-500 truncate max-w-[190px]">
											{#if pickerMode === 'multiple'}
												Klik tanggal untuk tambah/hapus
											{:else if pickerMode === 'range'}
												Klik tgl mulai lalu tgl akhir
											{:else}
												Klik 1 tanggal
											{/if}
										</div>

										<div class="flex items-center gap-2">
											<button
												type="button"
												onclick={() => { selectedDates = []; rangeStart = null; rangeEnd = null; activityDate = ''; }}
												class="text-[11px] font-bold text-slate-400 hover:text-red-500 transition-colors"
											>
												Reset
											</button>
											<button
												type="button"
												onclick={() => (showDatePickerModal = false)}
												class="px-3 py-1 rounded-md bg-blue-600 text-white font-bold text-[11px] hover:bg-blue-700 shadow-xs"
											>
												Selesai
											</button>
										</div>
									</div>
								</div>
							{/if}
						</div>
						<div class="space-y-2">
							<label for="guest-count" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Jumlah Tamu / Peserta</label
							>
							<input
								id="guest-count"
								type="text"
								bind:value={guestCount}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
					{:else}
						<div class="space-y-2">
							<label for="evaluation-date" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Tanggal Evaluasi</label
							>
							<input
								id="evaluation-date"
								type="date"
								bind:value={evaluationDate}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
					{/if}

					{#if proposalType === 'Sarana Prasarana'}
						<div class="space-y-2">
							<label for="activity-time" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Waktu Kegiatan</label
							>
							<input
								id="activity-time"
								type="time"
								bind:value={activityTime}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<div class="space-y-2">
							<label for="evaluation-date" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Tanggal Evaluasi</label
							>
							<input
								id="evaluation-date"
								type="date"
								bind:value={evaluationDate}
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
					{/if}

					{#if isActivitySupport}
						<div class="space-y-3 md:col-span-2">
							<div class="flex items-center justify-between">
								<p class="text-sm font-semibold text-slate-700 dark:text-slate-300">
									{effectiveActivity === 'Bus' ? 'Jenis Bantuan (Kendaraan / Bus)' : (effectiveActivity === 'Mess' ? 'Jenis Bantuan (Mess)' : (effectiveActivity === 'Konsumsi' ? 'Jenis Bantuan (Konsumsi)' : 'Jenis Bantuan'))}
								</p>
								<button
									type="button"
									onclick={addAssistanceItem}
									class="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
									><Plus size={16} /> Tambah</button
								>
							</div>
							<div class="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
								<div
									class="grid grid-cols-[1fr_140px_1fr_48px] gap-3 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase"
								>
									<span>{effectiveActivity === 'Bus' ? 'Jenis Kendaraan' : (effectiveActivity === 'Mess' ? 'Jenis Mess' : 'Jenis Konsumsi')}</span>
									<span>Jumlah</span>
									<span>Keterangan</span>
									<span></span>
								</div>
								{#each assistanceItems as item, index}
									<div
										class="grid grid-cols-[1fr_140px_1fr_48px] items-center gap-3 border-t border-slate-200 dark:border-slate-700 px-4 py-3"
									>
										<input
											aria-label={effectiveActivity === 'Bus' ? 'Jenis Kendaraan' : (effectiveActivity === 'Mess' ? 'Jenis Mess' : 'Jenis konsumsi')}
											type="text"
											bind:value={item.type}
											placeholder={effectiveActivity === 'Bus' ? 'Contoh: Bus Besar / Medium Bus / Elf' : (effectiveActivity === 'Mess' ? 'Contoh: Mess A / Mess Transit' : 'Contoh: Nasi kotak')}
											class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
										/>
										<input
											aria-label="Jumlah"
											type="text"
											bind:value={item.quantity}
											placeholder={effectiveActivity === 'Bus' ? 'Contoh: 1 Unit' : (effectiveActivity === 'Mess' ? 'Contoh: 2 Kamar / 3 Hari' : 'Contoh: 50 Kotak')}
											class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
										/>
										<input
											aria-label="Keterangan"
											type="text"
											bind:value={item.notes}
											placeholder={effectiveActivity === 'Bus' ? 'Contoh: Rute Gresik - Surabaya PP' : (effectiveActivity === 'Mess' ? 'Contoh: 3 hari / 2 malam' : 'Contoh: Siang & Malam')}
											class="w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
										/>
										<button
											type="button"
											onclick={() => removeAssistanceItem(index)}
											aria-label="Hapus jenis bantuan"
											class="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
											><Trash2 size={17} /></button
										>
									</div>
								{/each}
							</div>
						</div>
					{:else if isSportsFacility}
						<div class="space-y-2">
							<label for="forwarded-unit" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Unit Kerja Tujuan</label
							>
							<input
								id="forwarded-unit"
								type="text"
								bind:value={forwardedUnit}
								placeholder="Departemen..."
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<div class="space-y-2 md:col-span-2">
							<label for="evaluation-file" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Upload Berkas Pendukung</label
							>
							<label
								for="evaluation-file"
								class="flex min-h-36 cursor-pointer items-center justify-center gap-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-6 py-8 text-sm text-slate-600 dark:text-slate-400 hover:border-blue-400 hover:bg-blue-50"
							>
								<UploadCloud size={28} class="text-blue-600" />
								<span class="truncate">{evaluationFileName || 'Pilih file untuk diunggah'}</span>
							</label>
							<input
								id="evaluation-file"
								type="file"
								accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
								onchange={handleEvaluationFileInput}
								class="sr-only"
							/>
						</div>
					{:else}
						<div class="space-y-2 md:col-span-2">
							<label for="evaluator-notes" class="block text-sm font-semibold text-slate-700 dark:text-slate-300"
								>Penjelasan</label
							><textarea
								id="evaluator-notes"
								bind:value={evaluatorNotes}
								rows="5"
								placeholder="Tuliskan penjelasan hasil evaluasi..."
								class="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
							></textarea>
						</div>
					{/if}
				</div>
			</div>
		</div>
	{:else if Math.floor(Number(currentStage)) === 3 || currentStage === 4 || currentStage === 5}
		{#if currentStage === 4}
			<div class="print-hidden mt-8 mb-6 rounded-xl border border-blue-200 bg-blue-50 p-5">
				<h2 class="text-xl font-bold text-blue-900">Review Surat</h2>
				<p class="mt-1 text-sm text-blue-700">
					Silakan lakukan review dan cetak Lembar Evaluasi Final. Jika sudah sesuai, silakan lanjut ke tahap berikutnya.
				</p>
			</div>
		{/if}
		{#if currentStage !== 5}
			<div
				class="grid grid-cols-1 gap-6"
				class:lg:grid-cols-2={currentStage === 4 &&
					(proposalType === 'Bantuan Dana / Sponsorship' || effectiveActivity === 'Bus')}
				
			>
			<div
				class="print-document overflow-hidden rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm"
				class:print-hidden={printMode !== '' && printMode !== 'evaluasi'}
			>
				<div
					class="print-hidden flex items-center justify-between border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-5"
				>
					<div>
						<h2 class="font-bold text-slate-800 dark:text-slate-100">Lembar Evaluasi Usulan</h2>
						<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
							Data proposal terisi otomatis dari tahap sebelumnya.
						</p>
						<p class="mt-1 text-xs text-slate-400">
							Jenis: <strong>{proposalType}</strong> | Aktivitas:
							<strong>{effectiveActivity}</strong>
							| Format:
							<strong>{effectiveActivity === 'Bus' ? 'Permintaan Bantuan Kendaraan' : (effectiveActivity === 'Mess' ? 'Permintaan Mess' : (effectiveActivity === 'Konsumsi' ? 'Permintaan Konsumsi' : (isActivitySupport ? 'Akomodasi/Konsumsi' : 'Bantuan/Sponsorship')))}</strong>
						</p>
					</div>
					<div class="flex gap-2">
						{#if Number(currentStage) <= 3 || Number(currentStage) >= 4}
							<button
								onclick={printStageThreeDocument}
								class="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
								><Printer size={16} /> Cetak / Simpan PDF</button
							>
						{/if}
					</div>
				</div>

				<div
					class="document-paper p-6 text-[11px] leading-tight text-slate-900 dark:text-white sm:p-8"
					style="font-family: Arial, Helvetica, sans-serif;"
				>
					{#if proposalType === 'Sarana Prasarana'}
						<div class="document-header flex items-start p-3 pb-4">
							<div class="document-brand w-[110px] shrink-0">
								<img
									src="/logo-petrokimia.jpeg"
									alt="Logo Petrokimia Gresik"
									class="w-full object-contain"
								/>
							</div>
							<div class="flex-1 px-4">
								<p class="font-bold">{effectiveActivity === 'Bus' ? 'PERMINTAAN BANTUAN KENDARAAN' : (effectiveActivity === 'Mess' ? 'PERMINTAAN MESS' : (effectiveActivity === 'Konsumsi' ? 'PERMINTAAN KONSUMSI' : 'PERMINTAAN AKOMODASI / KONSUMSI'))}</p>
								<table class="mt-1 w-full text-[11px]">
									<tbody>
										<tr
											><td class="w-16">Dari</td><td class="w-2">:</td><td
												>VP Komunikasi Korporat</td
											></tr
										>
										<tr><td>Telp.</td><td>:</td><td>2152</td></tr>
										<tr
											><td>Nomor</td><td>:</td><td
												><input
													type="text"
													class="document-manual w-64 font-bold"
													value={`188 /NK.04.06/11/MI/${new Date().getFullYear()}`}
												/></td
											></tr
										>
										<tr><td>Tanggal</td><td>:</td><td>{formatDocumentDate(evaluationDate)}</td></tr>
									</tbody>
								</table>
							</div>
							<div class="w-[200px] shrink-0 border border-black p-2 text-[11px]">
								<p>Kepada :</p>
								<p>VP Yanum C.q.</p>
								<p>Bagian Sarana &</p>
								<p>Perlengkapan</p>
							</div>
						</div>

						<div class="px-3">
							<p>
								Untuk Kepentingan dinas, kami mohon disediakan fasilitas dengan perincian sebagai
								berikut:
							</p>

							{#if effectiveActivity === 'Bus'}
								<div class="mt-2">
									<p class="font-bold">I. Kendaraan / Bus</p>
									<table class="ml-4 w-full">
										<tbody>
											<tr>
												<td class="w-6">a.</td><td class="w-48">Jumlah Penumpang / Peserta</td><td class="w-2">:</td>
												<td><input type="text" class="document-manual w-full" value={guestCount} /></td>
											</tr>
											<tr>
												<td>b.</td><td>Nama Pemohon / Instansi</td><td>:</td>
												<td>{proposal?.institution_name || '-'}</td>
											</tr>
											<tr>
												<td>c.</td><td>Rute / Lokasi Tujuan</td><td>:</td>
												<td><input type="text" class="document-manual w-full" value={activityLocation || ''} /></td>
											</tr>
										</tbody>
									</table>
								</div>

								<div class="mt-3">
									<p class="font-bold">II. Rincian Kendaraan</p>
									<table class="mt-1 w-full border-collapse border border-black text-center">
										<thead>
											<tr>
												<th class="border border-black py-1 font-normal">Jenis Kendaraan</th>
												<th class="border border-black py-1 font-normal">Jumlah Unit</th>
												<th class="border border-black py-1 font-normal">Waktu / Jadwal</th>
												<th class="border border-black py-1 font-normal">Keterangan</th>
											</tr>
										</thead>
										<tbody>
											{#each assistanceItems as item}
												{#if String(item.type || '').trim() || String(item.quantity || '').trim()}
													<tr>
														<td class="border border-black px-2 py-1">{item.type}</td>
														<td class="border border-black px-2 py-1">{item.quantity}</td>
														<td class="border border-black px-2 py-1"><input type="text" class="document-manual w-full text-center" value={activityTime} /></td>
														<td class="border border-black px-2 py-1"><input type="text" bind:value={item.notes} class="document-manual w-full" /></td>
													</tr>
												{/if}
											{/each}
											{#if !assistanceItems.some((item) => String(item.type || '').trim() || String(item.quantity || '').trim())}
												<tr>
													<td class="border border-black px-2 py-1">Bus Operasional</td>
													<td class="border border-black px-2 py-1">1 Unit</td>
													<td class="border border-black px-2 py-1">{activityTime || '-'}</td>
													<td class="border border-black px-2 py-1">-</td>
												</tr>
											{/if}
										</tbody>
									</table>
								</div>
							{:else}
								<div class="mt-2">
								<p class="font-bold">{effectiveActivity === 'Mess' ? 'I. Mess' : 'I. Konsumsi'}</p>
								<table class="ml-4 w-full">
									<tbody>
										<tr
											><td class="w-6">a.</td><td class="w-48">Jumlah tamu / peserta</td><td
												class="w-2">:</td
											><td
												><input type="text" class="document-manual w-full" value={guestCount} /></td
											></tr
										>
										<tr
											><td>b.</td><td>Nama Perusahaan / Instansi</td><td>:</td><td
												>{proposal?.institution_name || '-'}</td
											></tr
										>
										<tr
											><td>c.</td><td>Lama Kunjungan</td><td>:</td><td
												><input type="text" class="document-manual w-full" /></td
											></tr
										>
									</tbody>
								</table>
							</div>

							<div class="mt-3">
								<p class="font-bold">{effectiveActivity === 'Mess' ? 'II. Mess' : 'II. Konsumsi'}</p>
								<table class="mt-1 w-full border-collapse border border-black text-center">
									<thead>
										<tr>
											<th class="border border-black py-1 font-normal">{effectiveActivity === 'Mess' ? 'Jenis Mess' : 'Jenis Konsumsi'}</th>
											<th class="border border-black py-1 font-normal">Jumlah</th>
											<th class="border border-black py-1 font-normal">Waktu</th>
											<th class="border border-black py-1 font-normal">Keterangan</th>
										</tr>
									</thead>
									<tbody>
										{#each assistanceItems as item}
											{#if String(item.type || '').trim() || String(item.quantity || '').trim()}
												<tr>
													<td class="border border-black px-2 py-1">{item.type}</td>
													<td class="border border-black px-2 py-1">{item.quantity}</td>
													<td class="border border-black px-2 py-1"
														><input
															type="text"
															class="document-manual w-full text-center"
															value={activityTime}
														/></td
													>
													<td class="border border-black px-2 py-1"
														><input
															type="text"
															bind:value={item.notes}
															class="document-manual w-full"
														/></td
													>
												</tr>
											{/if}
										{/each}
										{#if !assistanceItems.some((item) => String(item.type || '').trim() || String(item.quantity || '').trim())}
											<tr>
												<td class="border border-black px-2 py-1"
													><input type="text" class="document-manual w-full" /></td
												>
												<td class="border border-black px-2 py-1"
													><input type="text" class="document-manual w-full" /></td
												>
												<td class="border border-black px-2 py-1"
													><input type="text" class="document-manual w-full text-center" /></td
												>
												<td class="border border-black px-2 py-1"
													><input type="text" class="document-manual w-full" /></td
												>
											</tr>
											<tr>
												<td class="border border-black px-2 py-1"
													><input type="text" class="document-manual w-full" /></td
												>
												<td class="border border-black px-2 py-1"
													><input type="text" class="document-manual w-full" /></td
												>
												<td class="border border-black px-2 py-1"
													><input type="text" class="document-manual w-full text-center" /></td
												>
												<td class="border border-black px-2 py-1"
													><input type="text" class="document-manual w-full" /></td
												>
											</tr>
										{/if}
									</tbody>
								</table>
							</div>

														{/if}

							<div class="mt-3">
								<p class="font-bold">III. Kegiatan :</p>
								<table class="ml-4 w-full">
									<tbody>
										<tr
											><td class="w-6">a.</td><td class="w-24">Acara</td><td class="w-2">:</td><td
												><input
													type="text"
													class="document-manual w-full"
													value={activityEventName || proposal?.description || ''}
												/></td
											></tr
										>
										<tr
											><td>b.</td><td>Tempat</td><td>:</td><td
												><input
													type="text"
													class="document-manual w-full"
													value={activityLocation}
												/></td
											></tr
										>
										<tr
											><td>c.</td><td>Hari</td><td>:</td><td
												><input
													type="text"
													class="document-manual w-full"
													value={activityDay}
												/></td
											></tr
										>
										<tr
											><td>d.</td><td>Tanggal</td><td>:</td><td
												>{activityDate ? formatDocumentDate(activityDate) : '-'}</td
											></tr
										>
									</tbody>
								</table>
							</div>

							<div class="mt-3">
								<p class="font-bold">IV. Beban Anggaran :</p>
								<table class="ml-4 w-full">
									<tbody>
										<tr
											><td class="w-4">&gt;</td><td class="w-32">Dep / Biro / Bidang</td><td
												class="w-2">:</td
											><td>Komunikasi Korporat</td></tr
										>
										<tr
											><td>&gt;</td><td>Nomor Rekening</td><td>:</td><td
												>690120001 (Jamuan & representatif)</td
											></tr
										>
									</tbody>
								</table>
							</div>

							<p class="mt-4">Atas Kerjasama Saudara, kami sampaikan terima kasih.</p>

							<div class="mt-6 flex justify-between px-8 text-center">
								<div class="w-48 text-center">
									<p>Peminta</p>
									<p>Bag. Komunitas & Lembaga</p>
									<div class="signature-space relative flex h-20 w-full items-center justify-center">
										{#if currentStage >= 3.6}
											<img
												src="/ttd-doni-taufiq.png"
												alt="TTD Taufiq"
												class="absolute left-1/2 top-1/2 z-0 h-20 w-auto -translate-x-1/2 -translate-y-1/2 object-contain pointer-events-none"
											/>
										{/if}
									</div>
									<div class="relative inline-block text-center">
										<p class="relative z-10 font-bold underline underline-offset-2">
											Taufiq Fannani
										</p>
										<div class="relative inline-block">
											<p>2074892</p>
											{#if currentStage >= 3.3}
												<img
													src="/paraf-doni.png"
													alt="Paraf Doni"
													class="absolute top-1/2 -right-16 z-0 h-14 w-auto -translate-y-1/2 object-contain opacity-90"
												/>
											{/if}
										</div>
									</div>
								</div>
								<div class="w-48 text-center">
									<p>Mengetahui / Menyetujui</p>
									<p>VP Komunikasi Korporat</p>
									<div class="signature-space relative flex h-20 w-full items-center justify-center">
										{#if currentStage >= 4}
											<img
												src="/ttd-doni-taufiq.png"
												alt="TTD Ari Primantara"
												class="absolute left-1/2 top-1/2 z-0 h-20 w-auto -translate-x-1/2 -translate-y-1/2 object-contain pointer-events-none"
											/>
										{/if}
									</div>
									<div class="relative inline-block text-center">
										<p class="relative z-10 font-bold underline underline-offset-2">Ari Primantara</p>
										<p class="relative z-10">2125386</p>
									</div>
								</div>
							</div>

							<div class="mt-12 text-[10px]">
								<p>Lembar 1 : Bagian Sarana & Perlengkapan</p>
								<p>Lembar 2 : Unit Kerja Peminta</p>
							</div>
						</div>
					{:else}
						<div class="document-header flex items-center border-2 border-black p-3">
							<div class="document-brand w-[110px] shrink-0">
								<img
									src="/logo-petrokimia.jpeg"
									alt="Logo Petrokimia Gresik"
									class="w-full object-contain"
								/>
							</div>
							<div class="flex-1 pr-[110px] text-center">
								<p class="text-[13px] leading-tight font-extrabold uppercase">
									Evaluasi Usulan Pemberian Bantuan/Sponsorship
								</p>
								<p class="text-[13px] leading-tight font-extrabold uppercase">
									Nomor : {formatEvaluationNumber(evaluationNumber || createEvaluationNumber())}
								</p>
							</div>
						</div>

						<div class="document-block space-y-1.5 border-x-2 border-b-2 border-black p-2">
							<div class="document-row">
								<span>Nama Pemohon</span><span>:</span><input
									value={proposal?.institution_name || '-'}
									readonly
									class="document-auto"
								/>
							</div>
							<div class="document-row">
								<span>Nomor Surat</span><span>:</span><input
									value={proposal?.proposal_number || '-'}
									readonly
									class="document-auto"
								/>
							</div>
							<div class="document-row">
								<span>Tanggal Surat</span><span>:</span><input
									value={formatDocumentDate(letterDate)}
									readonly
									class="document-auto"
								/>
							</div>
							<div class="document-row">
								<span>Perihal</span><span>:</span><input
									value={proposal?.description || proposalType}
									readonly
									class="document-auto"
								/>
							</div>
						</div>

						<div class="document-block border-x-2 border-b-2 border-black p-2">
							<p class="mb-1 font-semibold">Diusulkan untuk diberikan :</p>
							<div class="document-row">
								<label
									><input
										type="checkbox"
										bind:checked={usulDana}
										disabled={currentStage === 4 || currentStage === 5}
										class="document-check"
									/> Bantuan Dana</label
								><span>:</span><input
									value={nominalDana}
									oninput={(e) => {
										nominalDana = formatNumber(e.currentTarget.value);
										e.currentTarget.value = nominalDana;
									}}
									disabled={currentStage === 4 || currentStage === 5}
									class="document-manual"
								/>
							</div>
							<div class="document-row">
								<label
									><input
										type="checkbox"
										bind:checked={usulMaterial}
										disabled={currentStage === 4 || currentStage === 5}
										class="document-check"
									/> Bantuan Material</label
								><span>:</span><input
									value={nominalMaterial}
									oninput={(e) => {
										nominalMaterial = formatNumber(e.currentTarget.value);
										e.currentTarget.value = nominalMaterial;
									}}
									disabled={currentStage === 4 || currentStage === 5}
									class="document-manual"
								/>
							</div>
							<div class="document-row">
								<label
									><input
										type="checkbox"
										bind:checked={usulSponsorship}
										disabled={currentStage === 4 || currentStage === 5}
										class="document-check"
									/> Sponsorship</label
								><span>:</span><input
									value={nominalSponsorship}
									oninput={(e) => {
										nominalSponsorship = formatNumber(e.currentTarget.value);
										e.currentTarget.value = nominalSponsorship;
									}}
									disabled={currentStage === 4 || currentStage === 5}
									class="document-manual"
								/>
							</div>
						</div>

						<div class="document-block border-x-2 border-b-2 border-black p-2">
							<p class="font-semibold">Kompensasi Sponsorship :</p>
							<input
								bind:value={sponsorshipCompensation}
								placeholder="-"
								class="document-manual mt-1 w-full"
							/>
						</div>

						<div class="document-block border-x-2 border-b-2 border-black p-2">
							<p class="mb-2 font-semibold">Alasan Pemberian Bantuan :</p>
							<div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
								<div>
									<p class="font-semibold">a. Wilayah</p>
									{#each regionOptions as option}<label class="document-option"
											><input
												type="radio"
												name="document-region"
												value={option}
												checked={documentRegion === option}
												onchange={() => {
													documentRegion = option;
													documentFieldsTouched = true;
												}}
											/>{option}</label
										>{/each}
								</div>
								<div>
									<p class="font-semibold">b. Instansi/ lembaga</p>
									{#each institutionOptions as option}<label class="document-option"
											><input
												type="radio"
												name="document-institution"
												value={option}
												checked={documentInstitution === option}
												onchange={() => {
													documentInstitution = option;
													documentFieldsTouched = true;
												}}
											/>{option}</label
										>{/each}
								</div>
								<div>
									<p class="font-semibold">c. Jenis Kegiatan</p>
									{#each activityOptions as option}<label class="document-option"
											><input
												type="radio"
												name="document-activity"
												value={option}
												checked={documentActivity === option}
												onchange={() => {
													documentActivity = option;
													documentFieldsTouched = true;
												}}
											/>{option}</label
										>{/each}
								</div>
							</div>
						</div>

						<div class="document-block border-x-2 border-b-2 border-black p-2">
							<p class="mb-1">
								- Evaluasi usulan bantuan ini sesuai dengan memo izin prinsip nomor :
							</p>
							<input
								bind:value={memoIzin}
								disabled={currentStage === 4 || currentStage === 5}
								class="document-manual w-full font-semibold"
							/>
						</div>

						<div class="document-block min-h-24 border-x-2 border-b-2 border-black p-2">
							<p class="font-semibold">Disposisi :</p>
						</div>

						<div class="document-signatures grid grid-cols-3 border-x-2 border-b-2 border-black">
							<div class="flex flex-col border-r-2 border-black p-2">
								<p class="mb-1">Tanggal :</p>
								<p class="font-semibold">Dievaluasi Oleh</p>
								<div class="relative flex h-20 w-full items-center justify-start">
									{#if currentStage >= 3.5}
										<img
											src="/ttd-doni-taufiq.png"
											alt="TTD Doni Aru"
											class="absolute left-0 top-1/2 z-0 h-20 w-auto -translate-y-1/2 object-contain pointer-events-none"
										/>
									{/if}
								</div>
								<p class="relative z-10 mt-1 font-bold">Doni Aru Sunggoro</p>
								<p class="relative z-10 text-[10px]">Associate Officer Hubungan Komunitas</p>
							</div>
							<div class="flex flex-col border-r-2 border-black p-2">
								<p class="mb-1">Tanggal :</p>
								<p class="font-semibold">Diperiksa Oleh</p>
								<div class="relative flex h-20 w-full items-center justify-start">
									{#if currentStage >= 3.6}
										<img
											src="/ttd-doni-taufiq.png"
											alt="TTD Taufiq Fannani"
											class="absolute left-0 top-1/2 z-0 h-20 w-auto -translate-y-1/2 object-contain pointer-events-none"
										/>
									{/if}
								</div>
								<p class="relative z-10 mt-1 font-bold">Taufiq Fannani</p>
								<p class="relative z-10 text-[10px]">AVP Komunitas Lembaga</p>
								<p class="relative z-10 text-[10px]">2074892</p>
							</div>
							<div class="flex flex-col p-2">
								<p class="mb-1">Tanggal :</p>
								<p class="font-semibold">Menyetujui</p>
								<div class="relative flex h-20 w-full items-center justify-start">
									{#if currentStage >= 4}
										<img
											src="/ttd-doni-taufiq.png"
											alt="TTD Ari Primantara"
											class="absolute left-0 top-1/2 z-0 h-20 w-auto -translate-y-1/2 object-contain pointer-events-none"
										/>
									{/if}
								</div>
								<p class="relative z-10 mt-1 font-bold">Ari Primantara</p>
								<p class="relative z-10 text-[10px]">VP Komunikasi Korporat</p>
								<p class="relative z-10 text-[10px]">2125386</p>
							</div>
						</div>
					{/if}
				</div>
				{#if saveMessage}<p class="print-hidden px-8 pb-4 text-sm font-semibold text-emerald-700">
						{saveMessage}
					</p>{/if}
			</div>

			{#if (currentStage === 4 || currentStage === 5) && (proposalType === 'Bantuan Dana / Sponsorship' || effectiveActivity === 'Bus')}
				<div
					class="print-document overflow-hidden rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm"
					class:print-hidden={printMode !== '' && printMode !== 'kuitansi'}
				>
					<div
						class="print-hidden flex items-center justify-between border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-5"
					>
						<div>
							<h2 class="font-bold text-slate-800 dark:text-slate-100">Kuitansi Bantuan</h2>
							<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Kuitansi tanda terima bantuan uang.</p>
						</div>
						<div class="flex gap-2">
							<button
								onclick={printKuitansi}
								class="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
								><Printer size={16} /> Cetak / Simpan PDF</button
							>
						</div>
					</div>

					<div
						class="document-paper p-6 text-[11px] leading-tight text-slate-900 dark:text-white sm:p-8"
						style="font-family: Arial, Helvetica, sans-serif;"
					>
						<div class="flex min-h-[280px] flex-col justify-between border-2 border-black p-5">
							<div>
								<div class="mb-6 flex justify-between font-bold">
									<span>{proposal?.institution_name || 'Masjid As Sholihin'}</span>
									<span
										>No. <input
											type="text"
											class="document-manual w-24 border-b border-black font-normal outline-none"
										/></span
									>
								</div>

								<h3 class="mb-6 text-center text-base font-bold tracking-widest">
									------- KUITANSI -------
								</h3>

								<table class="mb-4 w-full">
									<tbody>
										<tr>
											<td class="w-[140px] py-1.5">Sudah Terima Dari</td>
											<td class="w-4 py-1.5">:</td>
											<td class="py-1.5">PT Petrokimia Gresik</td>
										</tr>
										<tr>
											<td class="py-1.5">Banyaknya Uang</td>
											<td class="py-1.5">:</td>
											<td class="py-1.5">Rp {nominalDana || '0'}</td>
										</tr>
										<tr>
											<td class="py-1.5 pt-2 align-top">Untuk Pembayaran</td>
											<td class="py-1.5 pt-2 align-top">:</td>
											<td class="py-1.5 pt-2 align-top">
												<textarea class="document-manual h-16 w-full resize-none leading-tight"
													>{proposal?.description || ''}</textarea
												>
											</td>
										</tr>
									</tbody>
								</table>
							</div>

							<div class="mt-4 flex items-end justify-between">
								<div class="mb-4">
									<p class="text-lg font-bold underline underline-offset-4">
										Rp {nominalDana || '0'},-
									</p>
								</div>

								<div class="relative w-48 text-center">
									<p class="mb-2">Gresik, ....../......./ {new Date().getFullYear()}</p>
									<div class="relative h-20">
										{#if (parseFloat(String(approvedValue).replace(/\./g, '')) || 0) >= 5000000}
											<div
												class="absolute bottom-0 left-0 z-10 flex h-12 w-24 items-center justify-center p-2 text-center text-[11px] leading-tight text-slate-500 dark:text-slate-400"
											>
												Materai 10<br />ribu+Stempel
											</div>
										{/if}
									</div>
									<div class="w-full border-b border-black"></div>
								</div>
							</div>
						</div>
						<p
							class="print-hidden mt-4 inline-block rounded-md border border-yellow-300 bg-yellow-100 px-3 py-1.5 text-xs text-yellow-800"
						>
							Info: Lingkaran materai otomatis hilang jika nilai di bawah 5 juta.
						</p>
					</div>
				</div>
			{/if}
			<!-- BAP DOCUMENT -->
			{#if (currentStage === 4 || currentStage === 5) && (proposalType === 'Bantuan Dana / Sponsorship' || effectiveActivity === 'Bus')}
				<div
					class="print-document overflow-hidden rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm mt-6"
					class:print-hidden={printMode !== '' && printMode !== 'bap'}
				>
					<div
						class="print-hidden flex items-center justify-between border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-5"
					>
						<div>
							<h2 class="font-bold text-slate-800 dark:text-slate-100">Berita Acara (BAP)</h2>
							<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Berita Acara Serah Terima Bantuan.</p>
						</div>
						<div class="flex gap-2">
							<button
								onclick={printBAP}
								class="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
								><Printer size={16} /> Cetak / Simpan PDF</button
							>
						</div>
					</div>

					<div
						class="document-paper p-6 text-[11px] leading-tight text-slate-900 dark:text-white sm:p-8"
						style="font-family: 'Times New Roman', Times, serif;"
					>
						<!-- BAP Header -->
						<div class="mb-4 grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b-2 border-black pb-2 pt-2">
							<div class="flex h-16 w-32 items-center justify-center pl-2">
								<img src="/logo-petrokimia.jpeg" alt="Logo Petrokimia" class="max-h-full max-w-full" onerror={(e) => e.target.src='https://upload.wikimedia.org/wikipedia/id/5/52/Logo_Petrokimia_Gresik.png'} />
							</div>
							<div class="text-center">
								<h1 class="text-[13px] font-bold underline">BERITA ACARA SERAH TERIMA BANTUAN</h1>
								<p class="mt-1 font-bold">Nomor : &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</p>
							</div>
							<div class="flex h-16 w-32 items-center justify-center pr-2">
								<div class="text-right text-[10px] font-bold text-green-600 leading-tight">
									Petrokimia Gresik<br/>
									<span class="text-blue-500 text-lg">Peduli</span><br/>
									<span class="text-amber-500 text-lg">Berbagi</span>
								</div>
							</div>
						</div>

						<!-- BAP Body -->
						<div class="space-y-4 pt-2 text-[12px] leading-relaxed">
							<p>
								Pada hari ini ........................ tanggal ........................ bulan ........................ tahun <strong>Dua Ribu Dua Puluh Lima ( .... - .... - 2025 )</strong> dilaksanakan serah terima bantuan oleh dan antara :
							</p>

							<table class="w-full">
								<tbody>
									<tr>
										<td class="w-8 align-top">I.</td>
										<td class="w-48 align-top">Kadek Ardhika WK</td>
										<td class="w-4 align-top">:</td>
										<td class="align-top">Vice President Tanggung Jawab Sosial & Lingkungan (TJSL) PT Petrokimia Gresik, dalam hal ini bertindak untuk dan atas nama PT Petrokimia Gresik berkedudukan di Jalan Jenderal Akhmad Yani Gresik. Selanjutnya disebut <strong>PIHAK PERTAMA</strong></td>
									</tr>
									<tr><td colspan="4" class="h-2"></td></tr>
									<tr>
										<td class="align-top">II.</td>
										<td class="align-top">...........................................</td>
										<td class="align-top">:</td>
										<td class="align-top">Bertindak untuk dan atas nama <strong>{proposal?.institution_name || '...........................................'}</strong> dudukan di {proposal?.region || '...........................................'}, Selanjutnya disebut <strong>PIHAK KEDUA</strong></td>
									</tr>
								</tbody>
							</table>

							<p>
								Selanjutnya <strong>PIHAK PERTAMA</strong> dan <strong>PIHAK KEDUA</strong> secara bersama-sama disebut sebagai <strong>PARA PIHAK</strong> dan dalam kedudukannya tersebut diatas, menerangkan hal-hal sebagai berikut:
							</p>

							<ol class="list-decimal pl-5 space-y-2">
								<li class="pl-2">
									<strong>PIHAK PERTAMA</strong> menyerahkan kepada <strong>PIHAK KEDUA</strong>, dan <strong>PIHAK KEDUA</strong> menerima penyerahan dari <strong>PIHAK PERTAMA</strong> Bantuan uang tunai sebesar Rp {proposal?.disbursed_amount ? (parseFloat(proposal.disbursed_amount)).toLocaleString('id-ID') : '......................'} untuk {proposal?.title || '...........................................'}
								</li>
								<li class="pl-2">
									Dengan terlaksananya serah terima ini, maka terhitung sejak saat penandatanganan Berita Acara ini, segala hak, kewajiban, wewenang dan tanggungjawab pengelolaan bantuan tersebut pada angka 1 diatas telah beralih dari <strong>PIHAK PERTAMA</strong> kepada <strong>PIHAK KEDUA</strong>
								</li>
								<li class="pl-2">
									<strong>PIHAK KEDUA</strong> tidak diperkenankan memberikan imbalan dalam bentuk apapun kepada petugas <strong>PIHAK PERTAMA</strong> dalam rangka pemberian bantuan ini.
								</li>
								<li class="pl-2">
									<strong>PIHAK KEDUA</strong> menyampaikan laporan tertulis pertanggungjawaban penggunaan bantuan sebagaimana tersebut diatas kepada <strong>PIHAK PERTAMA</strong> setelah pelaksanaan kegiatan
								</li>
								<li class="pl-2">
									Dengan ditandatanganinya Berita Acara ini <strong>PIHAK KEDUA</strong> ikut serta menjaga nama baik <strong>PIHAK PERTAMA</strong>
								</li>
							</ol>

							<div class="mt-12 flex justify-between px-8 text-center">
								<div class="flex flex-col justify-between">
									<div>
										<p class="font-bold">PIHAK KEDUA</p>
										<p>Yang menerima bantuan</p>
										<p>{proposal?.institution_name || '...........................................'}</p>
									</div>
									<div class="mt-20 border-b border-black w-48 mx-auto"></div>
								</div>
								<div class="flex flex-col justify-between">
									<div>
										<p class="font-bold">PIHAK PERTAMA</p>
										<p>Yang menyerahkan</p>
										<p>PT Petrokimia Gresik</p>
									</div>
									<div class="mt-20">
										<p class="font-bold underline underline-offset-2">Kadek Ardhika WK</p>
										<p>Vice President TJSL</p>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			{/if}

		</div>
		{/if}
		{#if currentStage === 5}
			<div class="print-hidden mt-8">
				<div class="mb-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-6 shadow-sm">
					<h3 class="mb-4 text-lg font-bold text-slate-800 dark:text-slate-100">Tanggal Transaksi</h3>
					<div class="max-w-md">
						<input
							type="date"
							bind:value={transactionDate}
							class="w-full rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2.5 focus:border-blue-500 focus:outline-none"
						/>
					</div>
				</div>
				<UploadDokumen />
			</div>
		{/if}
	{:else}
		<div class="min-h-[180px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0 shadow-sm">
			<div class="overflow-x-auto">
				<table class="w-full text-left text-sm text-slate-700 dark:text-slate-300">
					<thead class="border-b-2 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-center text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-100">
						<tr>
							<th class="px-6 py-4 border-r border-slate-200 dark:border-slate-700">Tanggal</th>
							<th class="px-6 py-4 border-r border-slate-200 dark:border-slate-700">Status</th>
							<th class="px-6 py-4">Oleh</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-200 dark:divide-slate-700 text-center font-bold">
						{#if proposal?.history && proposal.history.length > 0}
							{#each proposal.history as entry}
								<tr class="hover:bg-slate-50 dark:hover:bg-slate-900">
									<td class="border-r border-slate-200 dark:border-slate-700 px-6 py-4">
										{new Date(entry.date)
											.toLocaleString('sv-SE', {
												year: 'numeric',
												month: '2-digit',
												day: '2-digit',
												hour: '2-digit',
												minute: '2-digit',
												second: '2-digit'
											})
											.replace(',', '')}
									</td>
									<td class="border-r border-slate-200 dark:border-slate-700 px-6 py-4">{entry.status}</td>
									<td class="px-6 py-4">{entry.user}</td>
								</tr>
							{/each}
						{:else}
							<tr>
								<td colspan="3" class="px-6 py-8 text-center font-normal text-slate-500 dark:text-slate-400">
									Belum ada riwayat tercatat.
								</td>
							</tr>
						{/if}
					</tbody>
				</table>
			</div>
		</div>
	{/if}

	<div class="print-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm">
		<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			{#if currentStage <= 3}
				<a
					href="/proposal"
					class="flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-6 py-3 text-base font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
					><ArrowLeft size={18} /> Kembali ke Proposal</a
				>
			{/if}
			{#if currentStage === 1}
				<button
					onclick={triggerApprove}
					class="rounded-lg bg-blue-700 px-6 py-3 text-base font-semibold text-white hover:bg-blue-800"
					>{isSponsorship ? 'Ajukan & Lanjut ke Penyaluran' : 'Ajukan'}</button
				>
			{:else if currentStage < 5}
				<div class="flex flex-wrap items-center gap-3">
					<button
						onclick={triggerUndo}
						class="rounded-lg border border-orange-200 bg-orange-50 px-6 py-3 text-base font-semibold text-orange-600 hover:bg-orange-100"
						>Batal Approve</button
					>
					{#if currentStage <= 3}
						<button
							onclick={saveDraft}
							class="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-6 py-3 text-base font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
							>Simpan Draft</button
						>
					{/if}
					<button
						onclick={triggerApprove}
						class="rounded-lg bg-blue-700 px-6 py-3 text-base font-semibold text-white hover:bg-blue-800"
						>{currentStage === 4 ? 'Approve & Lanjut Upload Dokumen' : 'Approve'}</button
					>
				</div>

			{:else if currentStage === 5}
				<div class="flex items-center gap-3">
					<button
						onclick={triggerUndo}
						class="rounded-lg border border-orange-200 bg-orange-50 px-6 py-3 text-base font-semibold text-orange-600 hover:bg-orange-100"
						>Batal Approve</button
					>
					<button
						class="rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 px-6 py-3 text-base font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
						><span class="flex items-center gap-2"
							><FileText size={18} /> Simpan Draft Unggahan</span
						></button
					>
					<button
						onclick={executeNext}
						class="flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-base font-bold text-white shadow-md hover:bg-emerald-700"
						><CheckCircle size={20} /> Simpan & Selesaikan Proposal</button
					>
				</div>
			{:else}
				<button
					onclick={executeNext}
					disabled={!proposal || currentStage === 6}
					class="rounded-lg bg-blue-700 px-6 py-3 text-base font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
					>Selesai</button
				>
			{/if}
		</div>
	</div>

	{#if confirmModal.show}
		<div
			class="print-hidden fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
		>
			<div class="w-full max-w-md rounded-xl bg-white dark:bg-slate-800 p-6 shadow-xl">
				<h3 class="mb-2 text-lg font-bold text-slate-800 dark:text-slate-100">{confirmModal.title}</h3>
				<p class="mb-6 text-sm text-slate-600 dark:text-slate-400">{confirmModal.message}</p>
				<div class="flex justify-end gap-3">
					<button
						onclick={() => (confirmModal.show = false)}
						class="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900"
						>Batal</button
					>
					<button
						onclick={executeConfirmAction}
						class={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${confirmModal.action === 'cancel' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}
						>{confirmModal.buttonText}</button
					>
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	.print-document {
		max-width: 820px;
		margin-inline: auto;
		background: white;
	}

	.document-header {
		min-height: 58px;
	}

	.document-block {
		background: white;
	}

	.document-row {
		display: grid;
		grid-template-columns: minmax(150px, 24%) 12px minmax(0, 1fr);
		align-items: center;
		gap: 4px;
		min-height: 20px;
	}

	.document-row > label {
		display: flex;
		align-items: center;
		gap: 5px;
	}

	.document-auto,
	.document-manual {
		width: 100%;
		min-width: 0;
		border: 1px solid #93c5fd;
		border-radius: 2px;
		padding: 2px 4px;
		font: inherit;
		line-height: 1.25;
		outline: none;
	}

	.document-auto {
		background: #eff6ff;
		color: #172554;
	}

	.document-manual {
		border-color: #facc15;
		background: #fefce8;
	}

	.document-manual:focus {
		background: white;
		box-shadow: 0 0 0 1px #eab308;
	}

	.document-check,
	.document-option input {
		appearance: none;
		-webkit-appearance: none;
		height: 13px;
		width: 13px;
		border: 1px solid black;
		background-color: white;
		margin: 0;
		flex-shrink: 0;
	}

	.document-check:checked,
	.document-option input:checked {
		background-color: white;
		position: relative;
	}

	.document-check:checked::after,
	.document-option input:checked::after {
		content: '\2714';
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		font-size: 10px;
		color: black;
		line-height: 1;
	}

	.document-option {
		display: flex;
		align-items: flex-start;
		gap: 5px;
		margin-top: 3px;
		cursor: pointer;
		line-height: 1.25;
	}

	.signature-space {
		height: 72px;
	}

	.document-brand {
		display: flex;
		align-items: center;
		gap: 6px;
		width: 150px;
		color: #174a35;
	}

	.document-brand-mark {
		display: flex;
		height: 32px;
		width: 32px;
		align-items: center;
		justify-content: center;
		border: 2px solid #198754;
		border-radius: 50% 50% 45% 45%;
		color: #198754;
		font-size: 9px;
		font-weight: 800;
	}

	.document-table td {
		border: 1px solid #334155;
		padding: 4px 6px;
		vertical-align: top;
	}

	.document-table td:first-child {
		width: 24%;
	}

	.document-table td:nth-child(2) {
		width: 2%;
	}

	.document-input {
		border: 0;
		border-bottom: 1px dotted rgb(100 116 139);
		background: transparent;
		padding: 1px 2px;
		font: inherit;
		outline: none;
	}

	.document-reason,
	.document-disposition,
	.document-signatures {
		border-color: #334155;
	}

	.document-reason p,
	.document-disposition p,
	.document-signatures div {
		line-height: 1.35;
	}

	@media print {
		:global(body) {
			background: white;
		}

		:global(aside),
		:global(header) {
			display: none !important;
		}

		:global(body > div) {
			margin: 0;
			height: auto !important;
		}

		:global(.overflow-hidden) {
			overflow: visible !important;
		}

		:global(.print-hidden) {
			display: none !important;
		}

		:global(main) {
			padding: 0 !important;
			margin: 0 !important;
			overflow: visible !important;
		}

		:global(.print-document) {
			border: 0;
			box-shadow: none;
			max-width: none;
		}

		:global(.document-paper) {
			padding: 0 !important;
		}

		.document-auto,
		.document-manual {
			border-color: transparent;
			background: transparent;
			box-shadow: none;
			padding-top: 0;
			padding-bottom: 0;
		}

		.signature-space {
			height: 45px !important;
		}

		.document-header {
			padding: 4px !important;
		}

		.document-block {
			padding: 4px !important;
		}

		.document-row {
			min-height: 16px !important;
			gap: 0 !important;
		}

		:global(.h-16) {
			height: 32px !important; /* Reduce Disposisi box height */
		}
	}
</style>

