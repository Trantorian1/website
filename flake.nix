{
  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs?ref=nixos-unstable";
    nixlib.url = "github:nix-util/nixlib";

    opencode-sandbox.url = "github:OpencodeSandbox/opencode-sandbox?ref=feat/opencodev2";
    opencode-sandbox.inputs.nixpkgs.follows = "nixpkgs";
    opencode-sandbox.inputs.nixlib.follows = "nixlib";
  };

  outputs = {nixlib, ...} @ inputs:
    nixlib.flake inputs ({self, ...}: {
      systems = ["x86_64-linux"];

      perSystem = {
        self',
        opencode-sandbox',
        pkgs,
        libpkgs,
        ...
      }: {
        formatter = pkgs.alejandra;

        packages = {
          sandbox = opencode-sandbox'.packages.sandbox.override {
            opencode-sandbox = {
              git.remote.url = "https://github.com/Trantorian1/website";
              git.shutdown.pushOnExit = false;
              git.withLocalChanges = true;

              forwardPorts = [8888];
              env.extend = [self'.packages.devenv];
              opencode.config.mountHomeConfig = true;
            };
          };

          devenv = libpkgs.mkEnv {
            packages = with pkgs; [
              hugo
              go
              pagefind

              self'.formatter
              rumdl
            ];
          };
        };

        devShells = {
          default = pkgs.mkShell {
            packages = [self'.packages.devenv];
          };
        };
      };
    });
}
