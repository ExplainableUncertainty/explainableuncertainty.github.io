// categoryTypes.ts — types and helpers for the category explorer.
import type { ColumnGroup } from './paperTypes';
import { getValue } from './paperTypes';
import type { Paper } from './paperTypes';

/** A single value within a dimension. */
export interface CategoryValue {
	value: string;
	summary: string;
	/** Optional curated display label (overrides humanizeLabel). */
	label?: string;
	/**
	 * Optional parent value: this value is a subcategory of another value in
	 * the same dimension (e.g. SHAP is a subcategory of uncertainty attribution).
	 * Subcategories are rendered nested under their parent instead of as
	 * top-level blocks.
	 */
	subcategoryOf?: string;
	/**
	 * Optional dot-path overriding where a value's papers are read from
	 * (defaults to the dimension's path in papersForValue).
	 */
	dataPath?: string;
}

export interface CategoryDimension {
	id: string;
	label: string;
	group: ColumnGroup;
	description: string;
	values: CategoryValue[];
}

/** A category group (one subpage of the category explorer). */
export interface CategoryGroup {
	id: ColumnGroup;
	label: string;
	description: string;
	color: string;
	bg: string;
}

/** The three category groups and their distinct colors. */
export const CATEGORY_GROUPS: CategoryGroup[] = [
	{
		id: 'research_context',
		label: 'Research Context',
		description:
			'The general properties of the machine learning task of the reviewed studies. This covers whether a study is method- or application-oriented, the application domain it targets, the data modality and ML task it addresses, and the intended target audience of the explanations.',
		color: 'var(--color-indigo-700)',
		bg: 'var(--color-indigo-100)',
	},
	{
		id: 'xuq_method',
		label: 'XUQ Methods',
		description:
			"Explore the methods used to generate explanations of uncertainty. This covers the type of uncertainty, the UQ method used to generate an uncertainty estimate, the specific uncertainty estimate, how the explanation is integrated with the model, the explanation's portability and locality, and the explanation output type",
		color: 'var(--color-orange-700)',
		bg: 'var(--color-orange-100)',
	},
	{
		id: 'xuq_evaluation',
		label: 'XUQ Evaluation',
		description:
			'Browse how the reviewed studies evaluated their explanations of uncertainty. This covers whether the explanations were evaluated in the first place, the type of evaluation performed (functionally-grounded, human-grounded, application-grounded, or anecdotal evidence), the Co-12 properties [1] addressed, and whether the applied XUQ method was benchmarked against other methods',
		color: 'var(--color-mauve-700)',
		bg: 'var(--color-mauve-100)',
	},
];

/** Get the group definition for a column group id. */
export function getCategoryGroup(groupId: ColumnGroup): CategoryGroup {
	return CATEGORY_GROUPS.find((g) => g.id === groupId) ?? CATEGORY_GROUPS[0];
}

/**
 * Split a dimension's values into top-level values and their subcategories.
 * Subcategories are values with a `subcategoryOf` field pointing at a
 * top-level value in the same dimension.
 */
export function splitSubcategories(values: CategoryValue[]): {
	top: CategoryValue[];
	subsByParent: Record<string, CategoryValue[]>;
} {
	const top = values.filter((v) => !v.subcategoryOf);
	const subsByParent: Record<string, CategoryValue[]> = {};
	values.forEach((v) => {
		if (!v.subcategoryOf) return;
		(subsByParent[v.subcategoryOf] ??= []).push(v);
	});
	return { top, subsByParent };
}

/** The full categories data file. */
export interface CategoriesData {
	intro: string;
	dimensions: CategoryDimension[];
}

/** A paper reference with enough info to display a link. */
export interface PaperRef {
	id: string;
	title: string;
	authors: string[];
	year: number | null;
	venue: string;
	doi: string;
}

/**
 * Compute the papers that contain a given value in a given dimension.
 * The dimension id maps to a path in the Paper object; a value may override
 * that path via its `dataPath` field (used by subcategories whose papers are
 * tracked in a dedicated field, e.g. attribution_detail).
 */
export function papersForValue(
	papers: Paper[],
	dimensionId: string,
	value: string,
	dataPath?: string
): PaperRef[] {
	// Map dimension id -> path in the Paper object.
	const pathMap: Record<string, string> = {
		research_type: 'general.research_type',
		application_domain: 'general.application_domain',
		data_modality: 'general.data_modality',
		ml_task: 'general.ml_task',
		audience: 'general.audience',
		uncertainty_type: 'xuq_method.uncertainty_type',
		uq_method: 'xuq_method.uq_method',
		uncertainty_estimate: 'xuq_method.uncertainty_estimate',
		integration_type: 'xuq_method.integration_type',
		portability: 'xuq_method.portability',
		locality: 'xuq_method.locality',
		explanation_output_type: 'xuq_method.explanation_output_type',
		attribution_detail: 'xuq_method.attribution_detail',
		evaluated: 'xuq_evaluation.evaluated',
		uncertainty_calibrated: 'xuq_evaluation.uncertainty_calibrated',
		evaluation_type: 'xuq_evaluation.evaluation_type',
		co12: 'xuq_evaluation.co12',
		benchmarked: 'xuq_evaluation.benchmarked',
	};
	const path = dataPath ?? pathMap[dimensionId];
	if (!path) return [];

	return papers
		.filter((p) => {
			const val = getValue(p, path);
			if (Array.isArray(val)) return val.map(String).includes(value);
			return String(val) === value;
		})
		.map((p) => ({
			id: p.id,
			title: p.title,
			authors: p.authors,
			year: p.year,
			venue: p.venue,
			doi: p.doi,
		}));
}

/**
 * Humanize a snake_case / spaced label. If a CategoryValue with a curated
 * `label` field is available, prefer passing that instead.
 */
/** Curated display labels for raw taxonomy values. */
const valueLabels: Record<string, string> = {
	"application_oriented": "Application-oriented",
	"method_oriented": "Method-oriented",
	"image": "Image",
	"tabular": "Tabular",
	"time series": "Time series",
	"text": "Text",
	"graph": "Graph",
	"structured spatiotemporal data": "Structured spatiotemporal data",
	"multimodal": "Multimodal",
	"event data": "Event data",
	"classification": "Classification",
	"regression": "Regression",
	"time series forecasting": "Time series forecasting",
	"trajectory prediction": "Trajectory prediction",
	"segmentation": "Segmentation",
	"object detection": "Object detection",
	"predictive": "Predictive",
	"epistemic": "Epistemic",
	"aleatoric": "Aleatoric",
	"other": "Other",
	"Not specified": "Not specified",
	"model_agnostic": "Model-agnostic",
	"model_specific": "Model-specific",
	"local": "Local",
	"global": "Global",
	"both": "Both",
	"uncertainty attribution": "Uncertainty attribution",
};

export function humanizeLabel(s: string): string {
        return s.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Display label for a taxonomy value: curated `label` if present, else humanized. */
export function displayLabel(v: CategoryValue): string {
        return v.label ?? humanizeLabel(v.value);
}

/** Display label for a raw value string (uses the curated label when available). */
export function displayValueLabel(value: string): string {
	return valueLabels[value] ?? humanizeLabel(value);
}