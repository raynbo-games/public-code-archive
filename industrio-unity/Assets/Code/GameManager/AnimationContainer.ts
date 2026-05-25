export enum CharacterAnimations {
    HoldItem = "HoldItem",
    UseTool = "UseTool",
    PlaceBlock = "PlaceBlock",
    Grab = "Grab",
}

export enum CharacterAnimationEvents {
    UseTool = "UseTool",
}

export enum AnimationTarget {
    Character = "character",
}

export type AnimationsByTarget<T extends AnimationTarget> = T extends AnimationTarget.Character ? CharacterAnimations : never;
export type AnimationEventsByTarget<T extends AnimationTarget> = T extends AnimationTarget.Character ? CharacterAnimationEvents : never;

@CreateAssetMenu("Industrio/Animation Container")
export default class AnimationContainer extends AirshipScriptableObject {
    public character: AnimationClip[] = [];
    public characterEvents: AnimationEventData[];

    public Get<T extends AnimationTarget>(target: T, name: AnimationsByTarget<T>): AnimationClip {
        return this[target].find((clip) => clip.name === name)!;
    }

    public GetEvent<T extends AnimationTarget>(target: T, name: AnimationEventsByTarget<T>): AnimationEventData {
        return this[`${target}Events`].find((event) => event.name === name)!;
    }
}