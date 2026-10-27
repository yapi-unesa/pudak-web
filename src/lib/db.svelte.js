import { browser } from '$app/environment';
import { supabase } from '$lib/supabaseClient';

const DEFAULT_BUDGETS = [
	{ account_code: '690110003', account_name: 'Kehumasan', limit: 1500000000, remaining_amount: 1500000000, allocated_amount: 0 },
	{ account_code: '690130001', account_name: 'Bina Wilayah', limit: 2500000000, remaining_amount: 2500000000, allocated_amount: 0 }
];

const DEFAULT_INSTITUTIONS = [];
const DEFAULT_PROPOSALS = [];
const DEFAULT_REALIZATIONS = [];
const DEFAULT_VISITS = [];
const DEFAULT_COMPLAINTS = [];
const DEFAULT_DOCUMENTS = [];
const DEFAULT_INISIASI = [];
const DEFAULT_INTERNAL_EVENTS = [];

// Helper to retrieve data safely from localStorage
function getStored(key, fallback) {
	if (!browser) return fallback;
	try {
		const data = localStorage.getItem(`pudak_${key}`);
		return data ? JSON.parse(data) : fallback;
	} catch (e) {
		console.error('Failed to load localStorage for ' + key, e);
		return fallback;
	}
}

// Helper to save data safely
function saveStored(key, value) {
	if (!browser) return;
	try {
		localStorage.setItem(`pudak_${key}`, JSON.stringify(value));
	} catch (e) {
		console.error('Failed to save localStorage for ' + key, e);
	}
}

const EXCLUDED_REGION = 'Banyuwangi';

/**
 * @typedef {Object} Proposal
 * @property {string} id
 * @property {string} [registration_number]
 * @property {string} [institution_name]
 * @property {string} [applicant_name]
 * @property {string} [applicant_address]
 * @property {string} [province]
 * @property {string} [regency]
 * @property {string} [district]
 * @property {string} [village]
 * @property {string} [contact_person]
 * @property {string} [phone_number]
 * @property {string} [email]
 * @property {string} [category]
 * @property {number} [proposed_value]
 * @property {string} [date_received]
 * @property {string} [description]
 * @property {string} [region]
 * @property {number|string} [current_stage]
 * @property {string} [flow_status]
 * @property {number} [approved_value]
 * @property {string} [memo_izin]
 * @property {string} [transaction_date]
 * @property {string} [budget_account_code]
 * @property {boolean} [usul_dana]
 * @property {boolean} [usul_material]
 * @property {boolean} [usul_sponsorship]
 * @property {string} [nominal_dana]
 * @property {string} [nominal_material]
 * @property {string} [nominal_sponsorship]
 * @property {string} [activity_date]
 * @property {string} [activity_time]
 * @property {string} [activity_event_name]
 * @property {string} [activity_location]
 * @property {string} [sponsorship_compensation]
 * @property {string} [evaluation_number]
 * @property {string} [letter_date]
 * @property {string} [document_region]
 * @property {string} [document_institution]
 * @property {string} [document_activity]
 * @property {string} [disposition]
 * @property {string} [evaluator_date]
 * @property {string} [inspector_date]
 * @property {string} [evaluator_name]
 * @property {string} [evaluator_title]
 * @property {string} [inspector_name]
 * @property {string} [inspector_title]
 * @property {string} [evaluation_result]
 * @property {string} [evaluator_notes]
 * @property {string} [workflow_decision]
 * @property {any[]} [history]
 */

/**
 * @typedef {Object} Realization
 * @property {string|number} id
 * @property {string} proposal_id
 * @property {string} [spk_number]
 * @property {string} [spk_date]
 * @property {number} [disbursed_amount]
 * @property {string} [status]
 * @property {string} [transfer_date]
 * @property {string} [notes]
 */

/**
 * @typedef {Object} IndustryVisit
 * @property {string} id
 * @property {string} [tanggal]
 * @property {string} [sesi]
 * @property {string} [instansi]
 * @property {string} [tingkatan]
 * @property {string} [jurusan]
 * @property {string} [pic_nama]
 * @property {string} [pic_kontak]
 * @property {string} [tujuan]
 * @property {number} [jumlah_peserta]
 * @property {number} [jumlah_kendaraan]
 * @property {string} [jenis_kendaraan]
 * @property {string} [status]
 * @property {string} [dokumen]
 */

/**
 * @typedef {Object} DatabaseState
 * @property {any[]} budgets
 * @property {any[]} community_institutions
 * @property {Proposal[]} proposals
 * @property {Realization[]} realizations
 * @property {IndustryVisit[]} industry_visits
 * @property {any[]} complaints
 * @property {any[]} documents
 * @property {any[]} inisiasi
 * @property {any[]} internal_events
 * @property {{name: string, role: string, division?: string, email?: string, academic_year?: string}} currentUser
 */

// Global Svelte 5 Reactive State
/** @type {DatabaseState} */
export const db = $state({
	budgets: [],
	community_institutions: [],
	proposals: [],
	realizations: [],
	industry_visits: [],
	complaints: [],
	documents: [],
	inisiasi: [],
	internal_events: [],
	currentUser: {
		name: 'Haidar Ali Yafi',
		role: 'Staff Verifikator',
		academic_year: 'TA 2026',
		email: 'haidar.ali@pudak.id'
	}
});

const DATA_CLEAN_VERSION = 'pudak_clean_2026_10_26_v3';
if (browser) {
	if (localStorage.getItem('pudak_data_clean_flag') !== DATA_CLEAN_VERSION) {
		localStorage.removeItem('pudak_proposals');
		localStorage.removeItem('pudak_realizations');
		localStorage.removeItem('pudak_industry_visits');
		localStorage.removeItem('pudak_complaints');
		localStorage.removeItem('pudak_documents');
		localStorage.removeItem('pudak_community_institutions');
		localStorage.removeItem('pudak_inisiasi');
		localStorage.removeItem('pudak_internal_events');
		localStorage.removeItem('pudak_budgets');
		localStorage.setItem('pudak_data_clean_flag', DATA_CLEAN_VERSION);
	}
}

// Initialize database from localStorage / defaults
if (browser) {
	db.budgets = getStored('budgets', DEFAULT_BUDGETS);
	db.community_institutions = getStored('community_institutions', DEFAULT_INSTITUTIONS);
	db.proposals = getStored('proposals', DEFAULT_PROPOSALS);
	db.realizations = getStored('realizations', DEFAULT_REALIZATIONS);
	db.industry_visits = getStored('industry_visits', DEFAULT_VISITS);
	db.complaints = getStored('complaints', DEFAULT_COMPLAINTS).map((c, i) => ({
		...c,
		id: c.id || ('CMP-' + String(i + 1).padStart(3, '0')),
		address: c.address || ''
	}));
	db.documents = getStored('documents', DEFAULT_DOCUMENTS);
	db.inisiasi = getStored('inisiasi', DEFAULT_INISIASI);
	db.internal_events = getStored('internal_events', DEFAULT_INTERNAL_EVENTS);
} else {
	db.budgets = DEFAULT_BUDGETS;
	db.community_institutions = DEFAULT_INSTITUTIONS;
	db.proposals = DEFAULT_PROPOSALS;
	db.realizations = DEFAULT_REALIZATIONS;
	db.industry_visits = DEFAULT_VISITS;
	db.complaints = DEFAULT_COMPLAINTS;
	db.documents = DEFAULT_DOCUMENTS;
	db.inisiasi = DEFAULT_INISIASI;
	db.internal_events = DEFAULT_INTERNAL_EVENTS;
}

export function formatProposalId(id) {
	if (!id) return '';
	return String(id).replace(/^([LK])(\d+)/, '$1.$2');
}

// Remove legacy seed data if any
const excludedProposalIds = new Set(
	db.proposals
		.filter((proposal) => proposal.region === EXCLUDED_REGION)
		.map((proposal) => proposal.id)
);
db.community_institutions = db.community_institutions.filter(
	(institution) => institution.region !== EXCLUDED_REGION
);
db.proposals = db.proposals.filter((proposal) => proposal.region !== EXCLUDED_REGION);
db.realizations = db.realizations.filter(
	(realization) => !excludedProposalIds.has(realization.proposal_id)
);
db.industry_visits = db.industry_visits.filter(
	(visit) => !visit.instansi?.includes(EXCLUDED_REGION)
);

// Normalize proposal IDs (e.g. L010 -> L.010, K001 -> K.001)
if (browser) {
	let migrated = false;
	db.proposals = db.proposals.map((p) => {
		const formatted = formatProposalId(p.id);
		if (formatted !== p.id) {
			migrated = true;
			return { ...p, id: formatted };
		}
		return p;
	});
	db.realizations = db.realizations.map((r) => {
		const formatted = formatProposalId(r.proposal_id);
		if (formatted !== r.proposal_id) {
			migrated = true;
			return { ...r, proposal_id: formatted };
		}
		return r;
	});
	db.documents = db.documents.map((d) => {
		const formatted = formatProposalId(d.linked_id);
		if (formatted !== d.linked_id) {
			migrated = true;
			return { ...d, linked_id: formatted };
		}
		return d;
	});
	if (migrated) {
		saveStored('proposals', db.proposals);
		saveStored('realizations', db.realizations);
		saveStored('documents', db.documents);
	}
}

// Synchronize from Supabase
export async function syncFromSupabase() {
	if (!browser) return;
	db.isLoading = true;
	try {
		const [
			{ data: budgetsData, error: errBudgets },
			{ data: instData, error: errInst },
			{ data: propData, error: errProp },
			{ data: realData, error: errReal },
			{ data: visitsData, error: errVisits },
			{ data: compData, error: errComp },
			{ data: docsData, error: errDocs },
			{ data: inisData, error: errInis },
			{ data: eventsData, error: errEvents }
		] = await Promise.all([
			supabase.from('budgets').select('*').order('id', { ascending: true }),
			supabase.from('community_institutions').select('*').order('id', { ascending: false }),
			supabase.from('proposals').select('*').order('created_at', { ascending: false }),
			supabase.from('realizations').select('*').order('id', { ascending: false }),
			supabase.from('industry_visits').select('*').order('created_at', { ascending: false }),
			supabase.from('complaints').select('*').order('id', { ascending: false }),
			supabase.from('documents').select('*').order('id', { ascending: false }),
			supabase.from('inisiasi').select('*').order('id', { ascending: false }),
			supabase.from('internal_events').select('*').order('id', { ascending: false })
		]);

		if (errBudgets) console.warn('Supabase budgets error:', errBudgets);
		if (errInst) console.warn('Supabase community_institutions error:', errInst);
		if (errProp) console.warn('Supabase proposals error:', errProp);
		if (errReal) console.warn('Supabase realizations error:', errReal);
		if (errVisits) console.warn('Supabase industry_visits error:', errVisits);
		if (errComp) console.warn('Supabase complaints error:', errComp);
		if (errDocs) console.warn('Supabase documents error:', errDocs);
		if (errInis) console.warn('Supabase inisiasi error:', errInis);
		if (errEvents) console.warn('Supabase internal_events error:', errEvents);

		// Handle budgets
		if (budgetsData && budgetsData.length > 0) {
			db.budgets = budgetsData;
		} else if (DEFAULT_BUDGETS.length > 0) {
			// Populate initial budget accounts once if empty
			for (const b of DEFAULT_BUDGETS) {
				await supabase.from('budgets').upsert(b, { onConflict: 'account_code' });
			}
			const { data: refetchedBudgets } = await supabase.from('budgets').select('*');
			if (refetchedBudgets) db.budgets = refetchedBudgets;
		}

		if (instData) db.community_institutions = instData;
		if (propData) {
			db.proposals = propData.map((p) => ({
				...p,
				id: formatProposalId(p.id)
			}));
		}
		if (realData) {
			db.realizations = realData.map((r) => ({
				...r,
				proposal_id: formatProposalId(r.proposal_id)
			}));
		}
		if (visitsData) db.industry_visits = visitsData;
		if (compData) db.complaints = compData;
		if (docsData) {
			db.documents = docsData.map((d) => ({
				...d,
				linked_id: formatProposalId(d.linked_id)
			}));
		}
		if (inisData) {
			db.inisiasi = inisData.map((item) => ({
				...item,
				id: String(item.id),
				posAnggaran: item.posanggaran || item.posAnggaran || 'Bina Wilayah',
				targetOutput: item.targetoutput || item.targetOutput || ''
			}));
		}
		if (eventsData) db.internal_events = eventsData;

		dbActions.saveAll();
	} catch (err) {
		console.error('Failed to sync data with Supabase:', err);
	} finally {
		db.isLoading = false;
	}
}

// Actions
export const dbActions = {
	saveAll() {
		saveStored('budgets', db.budgets);
		saveStored('community_institutions', db.community_institutions);
		saveStored('proposals', db.proposals);
		saveStored('realizations', db.realizations);
		saveStored('industry_visits', db.industry_visits);
		saveStored('complaints', db.complaints);
		saveStored('documents', db.documents);
		saveStored('inisiasi', db.inisiasi);
		saveStored('internal_events', db.internal_events);
	},

	// Internal Events Actions
	async addInternalEvent(event) {
		const newEvent = { ...event, id: Math.max(0, ...db.internal_events.map(e => parseInt(e.id) || 0)) + 1 + '' };
		db.internal_events = [...db.internal_events, newEvent];
		this.saveAll();
		try {
			await supabase.from('internal_events').insert(newEvent);
		} catch (e) {
			console.error('Supabase addInternalEvent error:', e);
		}
		return newEvent;
	},
	async deleteInternalEvent(id) {
		db.internal_events = db.internal_events.filter(e => e.id !== id);
		this.saveAll();
		try {
			await supabase.from('internal_events').delete().eq('id', id);
		} catch (e) {
			console.error('Supabase deleteInternalEvent error:', e);
		}
	},

	async updateBudgetLimit(account_name, limit) {
		db.budgets = db.budgets.map(b => b.account_name === account_name ? { ...b, limit } : b);
		this.saveAll();
		try {
			await supabase.from('budgets').update({ limit }).eq('account_name', account_name);
		} catch (e) {
			console.error('Supabase updateBudgetLimit error:', e);
		}
	},

	async deductBudget(code, amount) {
		let updatedRemaining = 0;
		db.budgets = db.budgets.map((b) => {
			if (b.account_code === code) {
				updatedRemaining = Math.max(0, (b.remaining_amount || 0) - amount);
				return { ...b, remaining_amount: updatedRemaining };
			}
			return b;
		});
		this.saveAll();
		try {
			await supabase.from('budgets').update({ remaining_amount: updatedRemaining }).eq('account_code', code);
		} catch (e) {
			console.error('Supabase deductBudget error:', e);
		}
	},

	async clearAllData() {
		db.proposals = [];
		db.realizations = [];
		db.industry_visits = [];
		db.complaints = [];
		db.documents = [];
		if (browser) {
			localStorage.removeItem('pudak_proposals');
			localStorage.removeItem('pudak_realizations');
			localStorage.removeItem('pudak_industry_visits');
			localStorage.removeItem('pudak_complaints');
			localStorage.removeItem('pudak_documents');
		}
		this.saveAll();
		try {
			await Promise.allSettled([
				supabase.from('proposals').delete().neq('id', '___empty___'),
				supabase.from('realizations').delete().neq('id', 0),
				supabase.from('industry_visits').delete().neq('id', '___empty___'),
				supabase.from('complaints').delete().gt('id', -1),
				supabase.from('documents').delete().neq('id', 0)
			]);
		} catch (e) {
			console.error('Supabase clearAllData error:', e);
		}
	},

	// Proposal Actions
	async addProposal(proposal) {
		let newId = proposal.id ? formatProposalId(proposal.id) : '';
		if (!newId) {
			const prefix = (proposal.proposal_type === 'Kunjungan Industri') ? 'K.' : 'L.';
			
			let maxNum = 0;
			if (typeof localStorage !== 'undefined') {
				maxNum = parseInt(localStorage.getItem(`pudak_max_proposal_${prefix}`) || localStorage.getItem(`pudak_max_proposal_${prefix.replace('.', '')}`) || '0', 10);
			}

			if (maxNum === 0) {
				const existingIds = db.proposals
					.map((p) => p.id)
					.filter((id) => id && (id.startsWith(prefix) || id.startsWith(prefix.replace('.', ''))))
					.map((id) => parseInt(id.replace(/^[LK]\.?/, ''), 10))
					.filter((num) => !isNaN(num));
				maxNum = existingIds.length > 0 ? Math.max(...existingIds) : 0;
			}
			
			const newNum = maxNum + 1;
			if (typeof localStorage !== 'undefined') {
				localStorage.setItem(`pudak_max_proposal_${prefix}`, newNum.toString());
			}

			newId = prefix + String(newNum).padStart(3, '0');
		}

		const newProposal = {
			id: newId,
			registration_number: proposal.registration_number || proposal.id || '',
			proposal_number: proposal.proposal_number || proposal.id || '',
			other_letter: proposal.other_letter || null,
			date_received: proposal.date_received || new Date().toISOString().split('T')[0],
			institution_id: proposal.institution_id || 1,
			institution_name: proposal.institution_name || 'Lembaga Tanpa Nama',
			contact_person: proposal.contact_person || '',
			province: proposal.province || '',
			regency: proposal.regency || '',
			district: proposal.district || '',
			village: proposal.village || '',
			region: proposal.region || '',
			applicant_address: proposal.applicant_address || '',
			proposed_value: parseFloat(proposal.proposed_value) || 0.0,
			proposal_type:
				proposal.proposal_type || (proposal.portions_count ? 'Konsumsi' : 'Bantuan Dana'),
			category: proposal.category || 'Menunggu Klasifikasi',
			recommendation_status: proposal.recommendation_status || 'Menunggu',
			flow_status: proposal.flow_status || 'Berkas',
			history: proposal.history || [
				{ date: new Date().toISOString(), status: 'Proses Proposal', user: 'Maftuh Suadi' }
			],
			budget_account_code: proposal.budget_account_code || '5.1.02.01.01.0051',
			description: proposal.description || '',
			portions_count: proposal.portions_count ? parseInt(proposal.portions_count) : null,
			menu_preferences: proposal.menu_preferences || null
		};
		db.proposals = [newProposal, ...db.proposals];

		if (newProposal.flow_status === 'Realisasi' || newProposal.flow_status === 'Selesai') {
			this.addRealizationForProposal(newProposal.id, newProposal.proposed_value);
		}

		this.saveAll();

		try {
			const { error } = await supabase.from('proposals').insert(newProposal);
			if (error) console.error('Supabase addProposal error:', error);
		} catch (e) {
			console.error('Supabase addProposal error:', e);
		}

		return newProposal;
	},

	async addProposalHistory(id, status, user) {
		let updatedHistory = [];
		db.proposals = db.proposals.map((p) => {
			if (p.id === id || formatProposalId(p.id) === formatProposalId(id)) {
				const history = p.history || [];
				updatedHistory = [...history, { date: new Date().toISOString(), status, user }];
				return {
					...p,
					history: updatedHistory
				};
			}
			return p;
		});
		this.saveAll();
		try {
			await supabase.from('proposals').update({ history: updatedHistory }).eq('id', id);
		} catch (e) {
			console.error('Supabase addProposalHistory error:', e);
		}
	},

	async updateProposal(id, updates) {
		let updated = false;
		let mergedRecord = null;
		db.proposals = db.proposals.map((p) => {
			if (p.id === id || formatProposalId(p.id) === formatProposalId(id)) {
				updated = true;
				const merged = { ...p, ...updates };
				
				if (updates.budget_account_code) {
					const budget = db.budgets.find(b => b.account_code === updates.budget_account_code);
					if (budget) {
						merged.category = budget.account_name;
					}
				}
				const isRealizationPhase = updates.flow_status === 'Realisasi' || updates.flow_status === 'Selesai' || updates.flow_status === 'Selesai (Realisasi)' || !!updates.transaction_date;
				const isCompletedRealization = updates.flow_status === 'Selesai' || updates.flow_status === 'Selesai (Realisasi)' || !!updates.transaction_date;

				if (isRealizationPhase) {
					this.addRealizationForProposal(id, merged.approved_value || merged.proposed_value);
					if (isCompletedRealization) {
						const txDate = updates.transaction_date || new Date().toISOString().split('T')[0];
						db.realizations = db.realizations.map(r => 
							(r.proposal_id === id || formatProposalId(r.proposal_id) === formatProposalId(id)) ? { 
								...r, 
								status: 'Selesai', 
								disbursed_amount: Number(merged.approved_value || merged.proposed_value || r.disbursed_amount || 0),
								realization_date: txDate 
							} : r
						);
					}
				}
				mergedRecord = merged;
				return merged;
			}
			return p;
		});
		this.saveAll();

		try {
			const { error } = await supabase.from('proposals').update(updates).eq('id', id);
			if (error) console.error('Supabase updateProposal error:', error);

			const isCompletedRealization = updates.flow_status === 'Selesai' || updates.flow_status === 'Selesai (Realisasi)' || !!updates.transaction_date;
			if (isCompletedRealization) {
				const txDate = updates.transaction_date || new Date().toISOString().split('T')[0];
				await supabase.from('realizations').update({
					status: 'Selesai',
					realization_date: txDate,
					disbursed_amount: Number(mergedRecord?.approved_value || mergedRecord?.proposed_value || 0)
				}).eq('proposal_id', id);
			}
		} catch (e) {
			console.error('Supabase updateProposal error:', e);
		}

		return updated;
	},

	async deleteProposal(id) {
		db.proposals = db.proposals.filter((p) => p.id !== id && formatProposalId(p.id) !== formatProposalId(id));
		db.realizations = db.realizations.filter((r) => r.proposal_id !== id && formatProposalId(r.proposal_id) !== formatProposalId(id));
		db.documents = db.documents.filter((d) => (d.linked_type !== 'Proposal') || (d.linked_id !== id && formatProposalId(d.linked_id) !== formatProposalId(id)));
		this.saveAll();

		try {
			await Promise.all([
				supabase.from('proposals').delete().eq('id', id),
				supabase.from('realizations').delete().eq('proposal_id', id),
				supabase.from('documents').delete().eq('linked_type', 'Proposal').eq('linked_id', id)
			]);
		} catch (e) {
			console.error('Supabase deleteProposal error:', e);
		}
	},

	// Realization Actions
	async addRealizationForProposal(proposalId, value) {
		const exists = db.realizations.find((r) => r.proposal_id === proposalId || formatProposalId(r.proposal_id) === formatProposalId(proposalId));
		if (!exists) {
			const newRealization = {
				proposal_id: proposalId,
				spk_number: `SPK/BANTUAN/2026/${Math.floor(100 + Math.random() * 900)}`,
				spk_date: new Date().toISOString().split('T')[0],
				receipt_number: null,
				disbursed_amount: 0.0,
				realization_date: null,
				status: 'Proses',
				notes: ''
			};
			db.realizations = [...db.realizations, newRealization];
			this.saveAll();

			try {
				const { data } = await supabase.from('realizations').insert(newRealization).select();
				if (data && data[0]) {
					db.realizations = db.realizations.map(r => r.proposal_id === proposalId ? { ...r, id: data[0].id } : r);
					this.saveAll();
				}
			} catch (e) {
				console.error('Supabase addRealization error:', e);
			}
		}
	},

	async disburseRealization(proposalId, amount, receipt, notes) {
		let updatedRealization = null;
		db.realizations = db.realizations.map((r) => {
			if (r.proposal_id === proposalId) {
				updatedRealization = {
					...r,
					disbursed_amount: parseFloat(amount),
					receipt_number: receipt,
					realization_date: new Date().toISOString().split('T')[0],
					status: 'Selesai',
					notes: notes
				};

				db.proposals = db.proposals.map((p) => {
					if (p.id === proposalId) {
						if (p.budget_account_code) {
							this.deductBudget(p.budget_account_code, parseFloat(amount));
						}
						return { ...p, flow_status: 'Selesai', recommendation_status: 'Disetujui' };
					}
					return p;
				});

				return updatedRealization;
			}
			return r;
		});
		this.saveAll();

		try {
			await supabase.from('realizations').update({
				disbursed_amount: parseFloat(amount),
				receipt_number: receipt,
				realization_date: new Date().toISOString().split('T')[0],
				status: 'Selesai',
				notes: notes
			}).eq('proposal_id', proposalId);

			await supabase.from('proposals').update({
				flow_status: 'Selesai',
				recommendation_status: 'Disetujui'
			}).eq('id', proposalId);
		} catch (e) {
			console.error('Supabase disburseRealization error:', e);
		}

		return updatedRealization;
	},

	// Institution Actions
	async addInstitution(inst) {
		const newInst = {
			name: inst.name,
			category: inst.category || 'Yayasan',
			leader: inst.leader || '',
			phone: inst.phone || '',
			email: inst.email || '',
			address: inst.address || '',
			region: inst.region || '',
			ring_zone: inst.ring_zone || 'Ring 1',
			legal_number: inst.legal_number || '',
			established_date: inst.established_date || '',
			status: 'Aktif'
		};
		db.community_institutions = [newInst, ...db.community_institutions];
		this.saveAll();

		try {
			const { data } = await supabase.from('community_institutions').insert(newInst).select();
			if (data && data[0]) {
				newInst.id = data[0].id;
				db.community_institutions = db.community_institutions.map(i => i === newInst ? data[0] : i);
				this.saveAll();
			}
		} catch (e) {
			console.error('Supabase addInstitution error:', e);
		}

		return newInst;
	},

	async updateInstitution(id, updates) {
		db.community_institutions = db.community_institutions.map((i) =>
			i.id === id ? { ...i, ...updates } : i
		);
		this.saveAll();

		try {
			await supabase.from('community_institutions').update(updates).eq('id', id);
		} catch (e) {
			console.error('Supabase updateInstitution error:', e);
		}
	},

	async deleteInstitution(id) {
		db.community_institutions = db.community_institutions.filter((i) => i.id !== id);
		this.saveAll();

		try {
			await supabase.from('community_institutions').delete().eq('id', id);
		} catch (e) {
			console.error('Supabase deleteInstitution error:', e);
		}
	},

	// Visit Actions
	async addVisit(visit) {
		let maxNum = 0;
		if (typeof localStorage !== 'undefined') {
			maxNum = parseInt(localStorage.getItem('pudak_max_visit_id') || '0', 10);
		}
		
		if (maxNum === 0) {
			const numericIds = db.industry_visits.map((v) => parseInt(String(v.id).replace(/\D/g, '')) || 0);
			maxNum = Math.max(0, ...numericIds);
		}
		
		const newIdNum = maxNum + 1;
		if (typeof localStorage !== 'undefined') {
			localStorage.setItem('pudak_max_visit_id', newIdNum.toString());
		}

		const newId = `K${String(newIdNum).padStart(3, '0')}`;
		
		const newVisit = {
			id: newId,
			...visit
		};
		db.industry_visits = [...db.industry_visits, newVisit];
		this.saveAll();

		try {
			await supabase.from('industry_visits').insert(newVisit);
		} catch (e) {
			console.error('Supabase addVisit error:', e);
		}

		return newVisit;
	},

	async updateVisit(idOrObj, status) {
		let visitId = '';
		let updates = {};
		if (typeof idOrObj === 'object') {
			visitId = idOrObj.id;
			updates = idOrObj;
			db.industry_visits = db.industry_visits.map((v) => (v.id === idOrObj.id ? idOrObj : v));
		} else {
			visitId = idOrObj;
			updates = { status };
			db.industry_visits = db.industry_visits.map((v) => (v.id === idOrObj ? { ...v, status } : v));
		}
		this.saveAll();

		try {
			await supabase.from('industry_visits').update(updates).eq('id', visitId);
		} catch (e) {
			console.error('Supabase updateVisit error:', e);
		}
	},

	async deleteVisit(id) {
		db.industry_visits = db.industry_visits.filter((v) => v.id !== id);
		this.saveAll();

		try {
			await supabase.from('industry_visits').delete().eq('id', id);
		} catch (e) {
			console.error('Supabase deleteVisit error:', e);
		}
	},

	// Complaint Actions
	async addComplaint(complaint) {
		const tempId = complaint.id || `CMP-${String(db.complaints.length + 1).padStart(3, '0')}-${Date.now().toString().slice(-4)}`;
		const newComplaint = {
			id: tempId,
			reporter_name: complaint.reporter_name,
			reporter_phone: complaint.reporter_phone || '',
			complaint_date: complaint.complaint_date || new Date().toISOString().split('T')[0],
			complaint_time: complaint.complaint_time || new Date().toTimeString().slice(0, 5),
			title: complaint.title,
			description: complaint.description || '',
			impact_zone: complaint.impact_zone || 'Luar Ring',
			village: complaint.village || '',
			address: complaint.address || '',
			status: complaint.status || 'Baru',
			is_follow_up: complaint.is_follow_up || null,
			follow_up_status: complaint.follow_up_status || 'Menunggu',
			follow_up_date: complaint.follow_up_date || null,
			follow_up_time: complaint.follow_up_time || null,
			follow_up_notes: complaint.follow_up_notes || '',
			resolution: null
		};
		db.complaints = [newComplaint, ...db.complaints];
		this.saveAll();

		try {
			const { data } = await supabase.from('complaints').insert(newComplaint).select();
			if (data && data[0]) {
				newComplaint.id = data[0].id;
				db.complaints = db.complaints.map(c => c === newComplaint ? data[0] : c);
				this.saveAll();
			}
		} catch (e) {
			console.error('Supabase addComplaint error:', e);
		}

		return newComplaint;
	},

	async updateComplaint(id, updates) {
		db.complaints = db.complaints.map((c, index) => {
			const fallbackId = 'CMP-' + String(index + 1).padStart(3, '0');
			if (c.id === id || fallbackId === id) {
				return { ...c, ...updates };
			}
			return c;
		});
		this.saveAll();

		try {
			await supabase.from('complaints').update(updates).eq('id', id);
		} catch (e) {
			console.error('Supabase updateComplaint error:', e);
		}
	},

	// Inisiasi Actions
	async addInisiasi(init) {
		const tempId = Math.max(0, ...db.inisiasi.map((x) => parseInt(x.id) || 0)) + 1;
		const newInit = {
			kode: init.kode || `PROG-${String(tempId).padStart(5, '0')}`,
			nama: init.nama || init.title || '',
			pilar: init.pilar || init.category || 'Ekonomi',
			posAnggaran: init.posAnggaran || 'Bina Wilayah',
			tanggal: init.tanggal || init.date || new Date().toISOString().split('T')[0],
			realisasi: init.realisasi || (init.budget_estimate ? `Rp ${Number(init.budget_estimate).toLocaleString('id-ID')}` : 'Rp 0'),
			status: init.status || 'ACC',
			deskripsi: init.deskripsi || init.description || '',
			targetOutput: init.targetOutput || '',
			title: init.nama || init.title || '',
			category: init.pilar || init.category || 'Ekonomi',
			date: init.tanggal || init.date || new Date().toISOString().split('T')[0],
			budget_estimate: typeof init.realisasi === 'number' ? init.realisasi : (parseFloat(String(init.realisasi || '0').replace(/\D/g, '')) || 0),
			description: init.deskripsi || init.description || ''
		};
		db.inisiasi = [newInit, ...db.inisiasi];
		this.saveAll();

		try {
			const payload = {
				kode: newInit.kode,
				nama: newInit.nama,
				pilar: newInit.pilar,
				posanggaran: newInit.posAnggaran,
				tanggal: newInit.tanggal,
				realisasi: newInit.realisasi,
				status: newInit.status,
				deskripsi: newInit.deskripsi,
				targetoutput: newInit.targetOutput,
				title: newInit.title,
				category: newInit.category,
				date: newInit.date,
				budget_estimate: newInit.budget_estimate,
				description: newInit.description
			};
			const { data, error } = await supabase.from('inisiasi').insert(payload).select();
			if (error) console.error('Supabase addInisiasi error:', error);
			if (data && data[0]) {
				const inserted = data[0];
				newInit.id = String(inserted.id);
				db.inisiasi = db.inisiasi.map(x => x === newInit ? {
					...x,
					id: String(inserted.id),
					posAnggaran: inserted.posanggaran || x.posAnggaran,
					targetOutput: inserted.targetoutput || x.targetOutput
				} : x);
				this.saveAll();
			}
		} catch (e) {
			console.error('Supabase addInisiasi error:', e);
		}

		return newInit;
	},

	async updateInisiasi(id, updates) {
		db.inisiasi = db.inisiasi.map((x) => (String(x.id) === String(id) ? { ...x, ...updates } : x));
		this.saveAll();

		try {
			const payload = { ...updates };
			if (updates.posAnggaran) payload.posanggaran = updates.posAnggaran;
			if (updates.targetOutput) payload.targetoutput = updates.targetOutput;
			await supabase.from('inisiasi').update(payload).eq('id', id);
		} catch (e) {
			console.error('Supabase updateInisiasi error:', e);
		}
	},

	async deleteInisiasi(id) {
		db.inisiasi = db.inisiasi.filter((x) => x.id !== id);
		this.saveAll();

		try {
			await supabase.from('inisiasi').delete().eq('id', id);
		} catch (e) {
			console.error('Supabase deleteInisiasi error:', e);
		}
	},

	// Document Actions
	async addDocument(doc) {
		const newDoc = {
			file_name: doc.file_name,
			file_path: doc.file_path || `/uploads/${doc.file_name}`,
			file_size: doc.file_size || 1024 * 500,
			mime_type: doc.mime_type || 'application/pdf',
			document_type: doc.document_type || 'Legalitas',
			linked_type: doc.linked_type || 'Proposal',
			linked_id: doc.linked_id || '',
			uploaded_by: db.currentUser?.email || '',
			uploaded_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
		};
		db.documents = [...db.documents, newDoc];
		this.saveAll();

		try {
			const { data } = await supabase.from('documents').insert(newDoc).select();
			if (data && data[0]) {
				newDoc.id = data[0].id;
				db.documents = db.documents.map(d => d === newDoc ? data[0] : d);
				this.saveAll();
			}
		} catch (e) {
			console.error('Supabase addDocument error:', e);
		}

		return newDoc;
	},

	async deleteDocument(id) {
		db.documents = db.documents.filter((d) => d.id !== id);
		this.saveAll();

		try {
			await supabase.from('documents').delete().eq('id', id);
		} catch (e) {
			console.error('Supabase deleteDocument error:', e);
		}
	}
};
