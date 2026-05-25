import { Platform } from "@Easy/Core/Shared/Airship";
import { Player } from "@Easy/Core/Shared/Player/Player";
import { SetTimeout } from "@Easy/Core/Shared/Util/Timer";

type CodeToUser = {
    userId: string,
    time: number,
    ttl: number,
}

type UserToCode = {
    code: string,
    time: number,
    ttl: number,
}

export class CodeGenerator {
    /**A list of valid characters for codes */
    private static chars: string[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("");

    /**Cached code-user pairs used to minimize cache requests */
    private static cache: {
        userId: string,
        code: string,
        time: number,
        ttl: number,
    }[] = [];

    /**Adds a code-user pair to the cache to minimize cache requests */
    private static AddToCache(userId: string, code: string, time: number, ttl: number): void {
        if (this.cache.find((d) => d.userId === userId)) throw error(`User id of ${userId} is already stored!`);
        const data = {
            userId: userId,
            code: code,
            time: time,
            ttl: ttl,
        }
        this.cache.push(data);
        SetTimeout(data.time - os.time() + ttl, () => this.cache.remove(this.cache.indexOf(data)));
    }

    /**Gets a user id for a code that was previously loaded and still active */
    private static GetUserIdFromCache(code: string): string | undefined {
        const data = this.cache.find((d) => d.code === code);
        return data?.userId;
    }

    /**Gets a code for a user id that was previously loaded and still active */
    private static GetCodeFromCache(userId: string): string | undefined {
        const data = this.cache.find((d) => d.userId === userId);
        return data?.code;
    }

    /**Generates a code with the given length */
    public static Generate(length: number): string {
        const rng = new Random();
        let code = "";
        for (let i = 0; i < length; i++) code += rng.PickItem(this.chars)[0];
        return code;
    }

    /**
     * Generates a join code for a player
     * @param player The player to generate a code for (not userId as you only want to create a join code for logged in players)
     * @param ttl The time that the code will last for (in seconds)
     * @returns The existing or new code
     */
    private static CreatePlayerCode(player: Player, ttl: number): string {
        //Creates a new code
        let code: string = "";
        let res: LuaTuple<[boolean, unknown]> | undefined = undefined;
        while (code === "" || res?.[1] !== undefined && res[0]) {
            code = this.Generate(6);
            res = Platform.Server.CacheStore.GetKey(code).await();
        }

        //Adds to cache store
        Platform.Server.CacheStore.SetKey(code, {
            userId: player.userId,
            time: os.time(),
            ttl: ttl,
        } as CodeToUser, ttl).await();
        Platform.Server.CacheStore.SetKey(player.userId, {
            code: code,
            time: os.time(),
            ttl: ttl,
        } as UserToCode, ttl).await();

        return code;
    }

    /**
     * Gets a existing player code for a user
     * @param userId The user id to get a code for
     * @returns The existing code if there is one
     */
    public static GetPlayerCode(userId: string): string | undefined {
        if (!$SERVER) throw error(`Cannot create player code on client!`);

        //Tries to load from cache
        const code = this.GetCodeFromCache(userId);
        if (code) return code;
        
        //Loads from cache store
        const existingCodeRes = Platform.Server.CacheStore.GetKey(userId).await();
        if (existingCodeRes[0] && existingCodeRes[1] !== undefined) {
            const data = existingCodeRes[1] as UserToCode;
            this.AddToCache(userId, data.code, data.time, data.ttl);
            return data.code;
        }
    }

    /**
     * Gets an existing code or creates a new one
     * @param player The player to get a join code for (not userId as you only want to create a join code for logged in players)
     * @param ttl The ttl of the code if it creates a new one (in seconds)
     * @returns the player join code.
     */
    public static GetOrCreatePlayerCode(player: Player, ttl: number): string {
        if (!$SERVER) throw error(`Cannot create player code on client!`);
        
        //Tries to load existing code
        const existingCode = this.GetPlayerCode(player.userId);
        if (existingCode) return existingCode;

        //Creates new code and returns it
        return this.CreatePlayerCode(player, ttl);
    }

    /**Gets a user id from the join code if it exists */
    public static GetUserFromCode(code: string): string | undefined {
        if (!$SERVER) throw error(`Cannot create player from code on client!`);
        
        //Tries to load existing user
        const existingUser = this.GetUserIdFromCache(code);
        if (existingUser) return existingUser;

        //Loads from cache store
        const existingUserRes = Platform.Server.CacheStore.GetKey(code).await();
        if (existingUserRes[0] && existingUserRes[1] !== undefined) {
            const data = existingUserRes[1] as CodeToUser;
            this.AddToCache(data.userId, code, data.time, data.ttl);
            return data.userId;
        }
    }
}