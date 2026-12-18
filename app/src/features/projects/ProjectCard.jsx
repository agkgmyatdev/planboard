import { PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export default function ProjectCard({ project, onEdit, onDelete }) {
	const createdOn = new Date(project.createdAt).toLocaleDateString();

	return (
		<div className="flex flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
			<div
				className="h-1.5"
				style={{ backgroundColor: project.color }}
			/>

			<div className="flex flex-col gap-3 p-5">
				<div className="flex items-start justify-between gap-2">
					<h2 className="min-w-0 wrap-break-word font-semibold leading-tight">
						{project.name}
					</h2>

					<div className="flex shrink-0 gap-1">
						<Button
							variant="ghost"
							size="icon"
							aria-label={`Edit ${project.name}`}
							onClick={() => onEdit(project)}>
							<PencilSimpleIcon aria-hidden="true" />
						</Button>
						<Button
							variant="ghost"
							size="icon"
							aria-label={`Delete ${project.name}`}
							onClick={() => onDelete(project)}>
							<TrashIcon aria-hidden="true" />
						</Button>
					</div>
				</div>

				<p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
					{project.description ?? "No description"}
				</p>

				<p className="text-xs text-muted-foreground">
					Created {createdOn}
				</p>
			</div>
		</div>
	);
}
