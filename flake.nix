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
        lib,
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

              env.extend = with pkgs; [
                self'.packages.devenv

                # agent-specific
                nodejs
              ];

              forwardPorts = [8888];
              opencode.config.mountHomeConfig = true;
            };
          };

          devenv = libpkgs.mkEnv {
            packages = with pkgs; [
              hugo
              go
              pagefind

              # Formatters and checks
              self'.formatter
              rumdl
              typos
              htmltest
              taplo

              google-lighthouse
              chromium
            ];
          };

          website = pkgs.stdenv.mkDerivation {
            pname = "website";
            version = "0.1.0";

            # keep build outputs, caches and secrets out of the source copy
            src = pkgs.lib.cleanSourceWith {
              src = self;
              filter = path: type: let
                base = baseNameOf path;
              in
                !(builtins.elem base [
                  "public"
                  "resources"
                  ".hugo_build.lock"
                  ".rumdl_cache"
                  ".env"
                ]);
            };

            buildPhase = ''
              runHook preBuild
              ${lib.getExe pkgs.hugo} -D --cleanDestinationDir --destination "$out"
              ${lib.getExe pkgs.pagefind} --site "$out"
              runHook postBuild
            '';

            installPhase = "runHook preInstall; runHook postInstall";
          };

          server = pkgs.writeShellApplication {
            name = "server";
            text = ''
              exec ${lib.getExe pkgs.python3} -m http.server --directory "${self'.packages.website}" "''${1:-8000}"
            '';
          };
        };

        devShells = {
          default = pkgs.mkShell {
            packages = [self'.packages.devenv];
          };
        };

        # nix run .#server serves the built site (port argument optional)
        apps = {
          server = {
            type = "app";
            program = "${self'.packages.server}/bin/server";
          };
        };
      };
    });
}
