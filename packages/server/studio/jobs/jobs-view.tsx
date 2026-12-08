import { JobDetail } from "./job-detail"
import { jobIdOf } from "./job-id-of"
import { JobList } from "./job-list"

type Props = {
	path: string
	canEdit: boolean
	canRun: boolean
	onNavigate: (path: string) => void
	onRun: () => void
}

export function JobsView({ path, canEdit, canRun, onNavigate, onRun }: Props) {
	const id = jobIdOf(path)

	if (id === undefined) return <JobList canRun={canRun} onNavigate={onNavigate} onRun={onRun} />

	return <JobDetail key={id} id={id} canEdit={canEdit} onNavigate={onNavigate} />
}
