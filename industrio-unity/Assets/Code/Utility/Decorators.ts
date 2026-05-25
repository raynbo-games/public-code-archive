import Plugin from "Code/PluginManager/Plugin";


export function ConditionalPluginMethod<T>(value: boolean) {
  return (target: Plugin, property: string, descriptor: TypedPropertyDescriptor<T>) => {
    if (!value) {
      descriptor.value = (s: InferThis<T>, ...params: Parameters<T>): ReturnType<T> => {
        throw target.logger.Error(`Cannot execute stripped method '${property}'`);
      }
    }
    return descriptor;
  };
}