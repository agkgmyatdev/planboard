import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import ProjectForm from "./ProjectForm";

export default function ProjectFormDialog({ open, onOpenChange, project }) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>{project ? "Edit project" : "New project"}</DialogTitle>
					<DialogDescription>
                        {project ? "Change the details of this project." : "Group related tasks together."}
                    </DialogDescription>
				</DialogHeader>

				<ProjectForm
					project={project}
					onDone={() => onOpenChange(false)}
				/>
			</DialogContent>
		</Dialog>
	);
}
