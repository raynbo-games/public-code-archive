import { NetworkFunction } from "@Easy/Core/Shared/Network/NetworkFunction";
import Plot from "./Plot";
import { Player } from "@Easy/Core/Shared/Player/Player";
import PlotData from "./PlotData";
import PlayerActionManager from "Code/PlayerActionManager/PlayerActionManager";
import IsWithinBounds from "@RaynboGames/Core/Code/IsWithinBounds";
import { PlotLevels } from "Code/Data/PlotLevels";
import GameManager from "Code/GameManager/GameManager";
import SystemManager, { Logger } from "Code/SystemManager/SystemManager";

@AirshipComponentMenu("Survival Island/Singletons/Plot Manager")
export default class PlotManager extends AirshipSingleton {
    private loadClient = new NetworkFunction<[], [Vector3, PlotData]>("PlotManager.loadClient");
    public getRepairCost = new NetworkFunction<[], [number | void]>("PlotManager.getRepairCost");
    public repair = new NetworkFunction<[], [void]>("PlotManager.repair");
    public save = new NetworkFunction<[key: string], [void]>("PlotManager.save");
    public load = new NetworkFunction<[key: string], [void]>("PlotManager.load");
    public logger: Logger;
    public plots: Plot[] = [];

    public plotPosition: Vector3;
    public plotData: PlotData;

    public Initialize(): void {
        this.logger = SystemManager.Get().CreateLogger("Plot");
        if ($SERVER) this.InitializeServer();
        if ($CLIENT) this.InitializeClient();
        this.plots.forEach((plot) => plot.Initialize());
        this.logger.Send("Plots initialized");
    }

    @Client()
    private InitializeClient(): void {
        [this.plotPosition, this.plotData] = this.loadClient.client.FireServer();
    }

    @Server()
    private InitializeServer(): void {
        this.loadClient.server.SetCallback((player) => this.LoadClientOnServer(player));
        this.getRepairCost.server.SetCallback((player) => this.GetPlayerPlot(player)?.GetRepairCost());
        this.save.server.SetCallback((player, key) => this.GetPlayerPlot(player)?.SetPlotSave(key));
        this.load.server.SetCallback((player, key) => this.GetPlayerPlot(player)?.LoadPlotSave(key));
        this.repair.server.SetCallback((player) => this.GetPlayerPlot(player)?.Repair());
        PlayerActionManager.Get().placeBlock.server.OnClientEvent((player, position, rotationIndex, blockName) => {
            const plot = this.GetPlayerPlot(player);
            if (!plot) return;
            const localPos = position.sub(plot.gameObject.transform.position);
            if (!IsWithinBounds(localPos, new Vector3(0, 20, 0), new Vector3(PlotLevels[plot.data!.level].size, 40, PlotLevels[plot.data!.level].size))) return;
            plot.PlaceBlock(player, blockName, localPos, rotationIndex);
        });
        PlayerActionManager.Get().deleteBlock.server.OnClientEvent((player, blockId) => {
            const plot = this.GetPlayerPlot(player);
            if (!plot) return;
            plot.DeleteBlock(player, blockId);
        });
    }

    @Server()
    private LoadClientOnServer(player: Player): [Vector3, PlotData] {
        const plots = this.plots.filter((plot) => plot.owner === undefined);
        if (plots.size() === 0) {
            player.Kick("No plots available!");
            throw error(`No plots available for user: ${player.username}`);
        }
        const plot = plots[0];
        plot.owner = player;
        const data = GameManager.Get().data.get(player)!;
        plot.LoadPlot(new PlotData(data.plots[data.plotId]));
        plot.SpawnOwner();
        this.logger.Send(`Plot ${this.plots.indexOf(plot)} assigned to ${player.username}`);
        return [plot.gameObject.transform.position, plot.data!];
    }

    @Server()
    public UnloadClientOnServer(player: Player): PlotData | undefined {
        const plot = this.GetPlayerPlot(player);
        if (!plot) return;
        const data = plot.UnloadPlot();
        plot.owner = undefined;
        this.logger.Send(`Plot ${this.plots.indexOf(plot)} unassigned from ${player.username}`);
        return data;
    }

    @Server()
    public GetPlayerPlot(player: Player): Plot | undefined {
        return this.plots.find((plot) => plot.owner === player);
    }

    @Server()
    public GetPlotFromBlockId(blockId: number): Plot | undefined {
        for (let i = 0; i < this.plots.size(); i++) {
            const block = this.plots[i].blocks.find((b) => b.GetComponent<NetworkIdentity>()?.netId === blockId);
            if (block) return this.plots[i];
        }
    }
}